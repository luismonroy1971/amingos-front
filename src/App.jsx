import { useState } from 'react'
import './App.css'
import Toast from './components/Toast'
import Cumpleanos from './screens/Cumpleanos'
import Registro from './screens/Registro'

function App() {
  const [screen, setScreen] = useState('registro')
  const [toast, setToast] = useState(null)

  return (
    <div className="app">
      <div className="bg" />
      <div className="container">
        <div className="brand">
          <div className="brand__dot" />
          <div className="brand__text">Amigos</div>
        </div>

        {screen === 'registro' ? (
          <Registro onGoCumpleanos={() => setScreen('cumpleanos')} onToast={setToast} />
        ) : (
          <Cumpleanos onGoRegistro={() => setScreen('registro')} onToast={setToast} />
        )}
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}

export default App
