import { useState } from 'react'
import { motion } from 'framer-motion'
import ConfirmPsw from './components/confirm-psw'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="">
      <ConfirmPsw />
    </div>
  )
}

export default App
