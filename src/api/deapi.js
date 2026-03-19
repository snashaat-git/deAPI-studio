const BASE = 'https://api.deapi.ai/api/v1/client'

function getKey() {
  return localStorage.getItem('deapi_key') || ''
}

function authHeaders() {
  return {
    Authorization: `Bearer ${getKey()}`,
    Accept: 'application/json',
  }
}

async function handleResponse(res) {
  if (!res.ok) {
    let msg = `HTTP ${res.status}`
    try {
      const body = await res.json()
      msg = body.message || body.error || msg
    } catch (_) {}
    throw new Error(msg)
  }
  return res.json()
}

// Factory for JSON-body POST endpoints
function jsonPost(endpoint) {
  return async (params) => {
    const res = await fetch(`${BASE}/${endpoint}`, {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })
    const data = await handleResponse(res)
    return data.data
  }
}

// Factory for multipart/form-data POST endpoints
function formPost(endpoint) {
  return async (formData) => {
    const res = await fetch(`${BASE}/${endpoint}`, {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    })
    const data = await handleResponse(res)
    return data.data
  }
}

export const submitTxt2Img      = jsonPost('txt2img')
export const submitTxt2Video    = jsonPost('txt2video')
export const submitImg2Img      = formPost('img2img')
export const submitImg2Video    = formPost('img2video')
export const submitTxt2Audio    = formPost('txt2audio')
export const submitTxt2Music    = formPost('txt2music')
export const submitAudioFile2Txt = formPost('audiofile2txt')

export async function getBalance() {
  const res = await fetch(`${BASE}/balance`, { headers: authHeaders() })
  const data = await handleResponse(res)
  return data.data.balance
}

export async function getModels(inferenceType, page = 1) {
  const params = new URLSearchParams({
    'filter[inference_types]': inferenceType,
    per_page: 50,
    page,
  })
  const res = await fetch(`${BASE}/models?${params}`, { headers: authHeaders() })
  const data = await handleResponse(res)
  return data.data || []
}

export async function getStatus(requestId) {
  const res = await fetch(`${BASE}/request-status/${requestId}`, {
    headers: authHeaders(),
  })
  const data = await handleResponse(res)
  return data.data
}

export async function estimatePrice(task, params, isMultipart = false) {
  let res
  if (isMultipart) {
    res = await fetch(`${BASE}/${task}/price-calculation`, {
      method: 'POST',
      headers: authHeaders(),
      body: params,
    })
  } else {
    res = await fetch(`${BASE}/${task}/price-calculation`, {
      method: 'POST',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })
  }
  const data = await handleResponse(res)
  return data.data?.price
}

export async function boostPrompt(prompt, negativePrompt = '') {
  const res = await fetch(`${BASE}/prompt/image`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, negative_prompt: negativePrompt }),
  })
  const data = await handleResponse(res)
  return data.data
}
