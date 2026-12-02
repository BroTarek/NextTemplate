import React, { useEffect, useState } from 'react'
// check observer api also
const useScrollIndicator = () => {
  const [scrollPrecentage,setScrollPrecentage]=useState(0)
  const handleScrollPrecentage=()=>{
      console.log(document.body.scrollTop,document.documentElement.scrollTop,document.documentElement.scrollHeight,document.documentElement.clientHeight)
    const HowMuchScrolled=document.body.scrollTop||document.documentElement.scrollTop
    const height=document.documentElement.scrollHeight-document.documentElement.clientHeight
    setScrollPrecentage((HowMuchScrolled/height)*100)
  }
  useEffect(()=>{
    window.addEventListener("scroll",handleScrollPrecentage)
    return ()=>window.removeEventListener("scroll",handleScrollPrecentage)
  },[])
    return scrollPrecentage
}

export default useScrollIndicator