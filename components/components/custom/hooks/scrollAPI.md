window.scrollTo({
    top:0,
    left:0,
    behavior:"smooth"
})

handleScrollToSection=()=>{
    let pos = ref.current.getBoundingClientRect().top
    window.scrollTo({
        top:pos,
        behaviour:"smooth"


        
    })
}