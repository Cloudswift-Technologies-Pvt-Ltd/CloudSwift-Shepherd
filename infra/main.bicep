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

@description('Full image reference for MeshCentral. Empty deploys a placeholder.')
param meshImage string = ''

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
var meshAppName = 'shepherd-mesh-${shortEnv}'

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-shepherd-${shortEnv}-${suffix}'
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

// MeshCentral keeps its database, certificates and uploaded files on disk.
resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'stshepherd${shortEnv}${take(suffix, 8)}'
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: { name: 'Standard_LRS' }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

resource fileService 'Microsoft.Storage/storageAccounts/fileServices@2023-05-01' = {
  parent: storage
  name: 'default'
}

resource meshDataShare 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-05-01' = {
  parent: fileService
  name: 'mesh-data'
  properties: { shareQuota: 10 }
}

resource meshFilesShare 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-05-01' = {
  parent: fileService
  name: 'mesh-files'
  properties: { shareQuota: 50 }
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

resource envMeshData 'Microsoft.App/managedEnvironments/storages@2024-03-01' = {
  parent: appEnv
  name: 'mesh-data'
  properties: {
    azureFile: {
      accountName: storage.name
      accountKey: storage.listKeys().keys[0].value
      shareName: meshDataShare.name
      accessMode: 'ReadWrite'
    }
  }
}

resource envMeshFiles 'Microsoft.App/managedEnvironments/storages@2024-03-01' = {
  parent: appEnv
  name: 'mesh-files'
  properties: {
    azureFile: {
      accountName: storage.name
      accountKey: storage.listKeys().keys[0].value
      shareName: meshFilesShare.name
      accessMode: 'ReadWrite'
    }
  }
}

var meshHostname = '${meshAppName}.${appEnv.properties.defaultDomain}'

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
            { name: 'SHEPHERD_MESHCENTRAL_URL', value: 'https://${meshHostname}' }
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

resource mesh 'Microsoft.App/containerApps@2024-03-01' = {
  name: meshAppName
  location: location
  tags: tags
  properties: {
    managedEnvironmentId: appEnv.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 8080
        transport: 'http' // agents and the live screen use WebSockets
        allowInsecure: false
      }
    }
    template: {
      containers: [
        {
          name: 'meshcentral'
          image: empty(meshImage) ? placeholderImage : meshImage
          resources: { cpu: json('1.0'), memory: '2Gi' }
          env: [
            { name: 'MESH_HOSTNAME', value: meshHostname }
            { name: 'MESH_ALIAS_PORT', value: '443' }
          ]
          volumeMounts: [
            { volumeName: 'mesh-data', mountPath: '/opt/meshcentral/meshcentral-data' }
            { volumeName: 'mesh-files', mountPath: '/opt/meshcentral/meshcentral-files' }
          ]
        }
      ]
      volumes: [
        { name: 'mesh-data', storageType: 'AzureFile', storageName: envMeshData.name }
        { name: 'mesh-files', storageType: 'AzureFile', storageName: envMeshFiles.name }
      ]
      // MeshCentral holds agent connections in memory: exactly one replica, always on.
      scale: {
        minReplicas: 1
        maxReplicas: 1
      }
    }
  }
}

output apiAppName string = api.name
output meshAppName string = mesh.name
output apiUrl string = 'https://${api.properties.configuration.ingress.fqdn}'
output meshUrl string = 'https://${meshHostname}'
