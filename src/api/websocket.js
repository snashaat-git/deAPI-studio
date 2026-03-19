import Pusher from 'pusher-js'

let pusherInstance = null
let pusherApiKey = null

function getPusher(apiKey) {
  // Reuse instance only if same API key
  if (pusherInstance && pusherApiKey === apiKey) return pusherInstance
  // Disconnect stale instance before creating new one
  if (pusherInstance) {
    pusherInstance.disconnect()
    pusherInstance = null
  }
  pusherApiKey = apiKey
  pusherInstance = new Pusher('depin-api-prod-key', {
    wsHost: 'soketi.deapi.ai',
    wsPort: 443,
    forceTLS: true,
    disableStats: true,
    enabledTransports: ['ws', 'wss'],
    authEndpoint: 'https://api.deapi.ai/api/v1/client/broadcasting/auth',
    auth: {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
    },
  })
  return pusherInstance
}

export function resetPusher() {
  if (pusherInstance) {
    pusherInstance.disconnect()
    pusherInstance = null
    pusherApiKey = null
  }
}

/**
 * Subscribe to real-time updates for a job.
 * @returns {{ unsubscribe: function }}
 */
export function subscribeToJob(clientId, requestId, apiKey, onUpdate) {
  const pusher = getPusher(apiKey)
  const channelName = `private-client.${clientId}`

  let channel = pusher.channel(channelName)
  if (!channel) {
    channel = pusher.subscribe(channelName)
  }

  function handler(data) {
    if (data.request_id && data.request_id !== requestId) return
    onUpdate({
      status: data.status,
      progress: data.progress ?? null,
      previewUrl: data.preview ?? null,
      resultUrl: data.result_url ?? null,
      error: data.error ?? null,
    })
  }

  channel.bind('request.status.updated', handler)
  return { unsubscribe: () => channel.unbind('request.status.updated', handler) }
}
