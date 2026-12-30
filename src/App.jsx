import { Route,Routes } from 'react-router-dom'


import Navbar from './component/Navbar'
import Manager from './component/Manager'
import About from './About'
import Contact from './Contact'


function App() {


  return (
    <>
     <Navbar/>
      <Routes>
        
        <Route path="/" element={<Manager />} />
        <Route path="/about" element={<About/>} />
        <Route path="/contact" element={<Contact/>} />
        
      </Routes>
  
    
    </>
  )
}

export default App
