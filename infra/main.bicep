// CloudSwift Shepherd: all Azure resources, one environment deployed from main.
// Needs only Contributor on the resource group: no role assignments anywhere.
// Images come from GitHub's container registry (public), so no credentials are needed.
// Deploy with: .\scripts\deploy.ps1

targetScope = 'resourceGroup'

@description('Environment name, used in resource names.')
@allowed(['staging', 'production'])
param environmentName string = 'production'

@description('Azure region. Defaults to the resource group region.')
param location string = resourceGroup().location

@description('Full image reference for the API, e.g. ghcr.io/<org>/shepherd-api:<tag>. Empty deploys a placeholder.')
param apiImage string = ''

@description('Minimum API replicas. 0 lets the API scale to zero when idle, which costs less.')
param apiMinReplicas int = 0

var placeholderImage = 'mcr.microsoft.com/k8se/quickstart:latest'
var suffix = uniqueString(resourceGroup().id)
var shortEnv = environmentName == 'production' ? 'prod' : 'stg'
var tags = {
  app: 'cloudswift-shepherd'
  environment: environmentName
}

var apiAppName = 'shepherd-api-${shortEnv}'

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-shepherd-${shortEnv}-${suffix}'
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

resource appEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: 'cae-shepherd-${shortEnv}'
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logs.properties.customerId
        sharedKey: logs.listKeys().primarySharedKey
      }
    }
  }
}

resource api 'Microsoft.App/containerApps@2024-03-01' = {
  name: apiAppName
  location: location
  tags: tags
  properties: {
    managedEnvironmentId: appEnv.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 8000
        transport: 'auto'
        allowInsecure: false
      }
    }
    template: {
      containers: [
        {
          name: 'api'
          image: empty(apiImage) ? placeholderImage : apiImage
          resources: { cpu: json('0.5'), memory: '1Gi' }
          env: [
            { name: 'SHEPHERD_ENVIRONMENT', value: environmentName }
          ]
          probes: empty(apiImage) ? [] : [
            {
              type: 'Liveness'
              httpGet: { path: '/healthz', port: 8000 }
              periodSeconds: 30
            }
          ]
        }
      ]
      scale: {
        minReplicas: apiMinReplicas
        maxReplicas: 3
      }
    }
  }
}

output apiAppName string = api.name
output apiUrl string = 'https://${api.properties.configuration.ingress.fqdn}'
