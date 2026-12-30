import { Link, useLocation  } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  return (
    <header className=" transition-all duration-1000 text-gray-100 bg-violet-800 body-font">
  <div className="container mx-auto flex flex-wrap px-3 py-1 flex-col md:flex-row items-center">
    <Link to='/' className="flex title-font font-medium items-center text-white mb-4 md:mb-0 hover:scale-x-105 transition-all  ">
      
      <svg xmlns="http://www.w3.org/2000/svg" fill="white" className="w-7 h-7 text-white " viewBox="0 0 32 32"  xmlSpace="preserve"><path d="M25 19a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm3.052 5.332-2.75 2.75a1 1 0 0 1-1.413 0l-1.251-1.25a1 1 0 1 1 1.414-1.415l.544.544 2.042-2.043a1 1 0 1 1 1.414 1.414z"/><path d="M25 32c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zm0-12c-2.757 0-5 2.243-5 5s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5zM12 14c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zm0-12C9.243 2 7 4.243 7 7s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5z"/><path d="M17.854 32H4.058A4.062 4.062 0 0 1 0 27.942c0-6.616 5.383-12 12-12 2.268 0 4.477.638 6.388 1.843a1 1 0 1 1-1.067 1.691A9.96 9.96 0 0 0 12 17.942c-5.514 0-10 4.486-10 10A2.06 2.06 0 0 0 4.058 30h13.796a1 1 0 0 1 0 2z"/></svg>


      
      <span className=" text-xl">
       
        PASSMAN
       
        </span>
    </Link>
    <nav className="md:ml-auto flex flex-wrap items-center text-base justify-center ">
      <Link to='/' className={`mr-5 transition-all duration-300 ${
              currentPath === '/' ? 'font-bold' : ''
            }`}>Home</Link>
      <Link to='/about'className={`mr-5 transition-all duration-300 ${
              currentPath === '/about' ? 'font-bold' : ''
            }`}>About</Link>
      <Link to='/contact' className={`mr-5 transition-all duration-300 ${
              currentPath === '/contact' ? 'font-bold' : ''
            }`}>Contact</Link>
    
    </nav>
   
  </div>
</header>
  )
}

export default Navbar