import '@taxbit/react-sdk/style/inline.css'
import { TaxbitQuestionnaire } from '@taxbit/react-sdk'
import { useRetrieveToken } from './hooks/use-retrieve-token/useRetrieveToken'
import React from 'react'

// Taxbit SDK 7.x takes every setting except the token, form, data and
// callbacks in one `config` object.
const LoadingScreen = () => <span className='loader' />

const QUESTIONNAIRE_CONFIG = {
  // Fill in what Taxbit already holds (name, address, SSN) and lock it, so the
  // customer only reviews and submits. Taxbit always shows a missing or invalid
  // detail for the customer to fill in; the SDK can't lock those.
  rules: { adaptiveMode: 'skipLock' },
  // Pre-fill from the tax account / W-9 on file (SDK default, kept explicit).
  prepopulateWithSavedData: true,
  // Usage reporting to Taxbit is off until we've agreed to turn it on.
  telemetry: false,
  // The delivery choice is asked on our own screen (FE-1353) with BitGo's
  // wording. Keep the SDK's pre-ticked e-delivery checkbox off.
  wForm: { eDeliveryConsent: false },
  display: { screens: { loading: LoadingScreen } },
}

function App() {
  const token = useRetrieveToken()

  const onSubmitCallback = (data) => {
    console.log('onSubmitCallback', data)
  }

  const onSuccessCallback = () =>
    window.ReactNativeWebView?.postMessage('submitted')

  const onErrorCallback = () =>
    window.ReactNativeWebView?.postMessage('error')

  // With adaptiveMode 'skipLock' the form skips every step whose details Taxbit
  // holds and considers valid, so it opens on the Summary. Opening on any other
  // step means a name, address or SSN is missing or invalid, and the customer
  // would be asked to type it in. We don't allow that: tell the app so it can
  // send them to support instead. Only the first screen is checked.
  const firstStepChecked = React.useRef(false)
  const onProgressCallback = (progress) => {
    if (firstStepChecked.current) return
    firstStepChecked.current = true
    if (progress?.stepId !== 'summary') {
      window.ReactNativeWebView?.postMessage('invalid-details')
    }
  }

  return token ? (
    <TaxbitQuestionnaire
      bearerToken={token}
      questionnaire='W-FORM'
      config={QUESTIONNAIRE_CONFIG}
      onError={onErrorCallback}
      onProgress={onProgressCallback}
      onSubmit={onSubmitCallback}
      onSuccess={onSuccessCallback}
    />
  ) : (
    <span className='loader'/>
  )
}

export default App
