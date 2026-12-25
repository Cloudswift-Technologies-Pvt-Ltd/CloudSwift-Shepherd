// CloudSwift Shepherd: everything one environment (staging or production) needs.
// Deploy into an existing resource group:
//   az deployment group create -g <rg> -f infra/main.bicep -p infra/env/staging.bicepparam

targetScope = 'resourceGroup'

@description('Environment name, used in resource names.')
@allowed(['staging', 'production'])
param environmentName string

@description('Azure region. Defaults to the resource group region.')
param location string = resourceGroup().location

@description('Full image reference for the API. Empty on the very first deploy, before CI has pushed an image.')
param apiImage string = ''

@description('Full image reference for MeshCentral. Empty on the very first deploy.')
param meshImage string = ''

@description('Minimum API replicas. 0 lets staging scale to zero when idle.')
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

resource registry 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: 'crshepherd${shortEnv}${suffix}'
  location: location
  tags: tags
  sku: { name: 'Basic' }
  properties: {
    adminUserEnabled: false
  }
}

// The apps pull images with this identity, so no registry passwords exist anywhere.
resource pullIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-shepherd-${shortEnv}'
  location: location
  tags: tags
}

var acrPullRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '7f951dda-4ed3-4680-a7ca-43fe172d538d')

resource acrPull 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(registry.id, pullIdentity.id, acrPullRoleId)
  scope: registry
  properties: {
    roleDefinitionId: acrPullRoleId
    principalId: pullIdentity.properties.principalId
    principalType: 'ServicePrincipal'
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
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: { '${pullIdentity.id}': {} }
  }
  dependsOn: [acrPull]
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
      registries: [
        {
          server: registry.properties.loginServer
          identity: pullIdentity.id
        }
      ]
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
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: { '${pullIdentity.id}': {} }
  }
  dependsOn: [acrPull]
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
      registries: [
        {
          server: registry.properties.loginServer
          identity: pullIdentity.id
        }
      ]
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
          probes: empty(meshImage) ? [] : [
            {
              type: 'Liveness'
              httpGet: { path: '/health.ashx', port: 8080 }
              initialDelaySeconds: 60
              periodSeconds: 30
              failureThreshold: 3
            }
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

output registryName string = registry.name
output registryLoginServer string = registry.properties.loginServer
output apiAppName string = api.name
output meshAppName string = mesh.name
output apiUrl string = 'https://${api.properties.configuration.ingress.fqdn}'
output meshUrl string = 'https://${meshHostname}'
