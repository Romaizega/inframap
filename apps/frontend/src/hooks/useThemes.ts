import { useState, useEffect } from "react";


export const useTheme = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(()=> {
    const current = localStorage.getItem('theme')
    if(current === 'dark' || current === 'light') { 
      return current
    }
    return 'dark'
  })

 useEffect(() => {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
}, [theme]);

const toggle = () => {
  setTheme((prev) => {
    const next = prev === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    return next
  })
}
 return {theme, toggle}
  
}