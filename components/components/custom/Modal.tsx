"use client";
import React, { ReactNode, RefObject, useEffect, useRef, useState } from "react";




const useClickOutside = ({
  onClose,
  ModalRef,
}: {
  onClose: () => void;
  ModalRef: RefObject<HTMLElement | null>;
}) => {
  useEffect(()=>{
    const handleCloseOutside=(event:TouchEvent|MouseEvent)=>{

        if (ModalRef.current && !ModalRef.current.contains(event.target as Node)){
          console.log(!ModalRef.current.contains(event.target as Node))
          onClose()
        } 
    }
    
    document.addEventListener("touchstart",handleCloseOutside)
    document.addEventListener("mousedown",handleCloseOutside)
    
  },[ModalRef,onClose])
    
  
};
type ModalProps = {
  children: ReactNode;
  isModalOpen: boolean;
  onClose: () => void;
};
const Modal = ({ children, isModalOpen, onClose }: ModalProps) => {
  const ModalRef = useRef<HTMLDivElement>(null);
  useClickOutside({ onClose, ModalRef });
  return (
    isModalOpen && (
      <>
        {/**the whole container */}
        <div className="fixed top-0 bottom-0 left-0 right-0 flex justify-center bg-amber-950">
          <div className="bg-amber-600 flex justify-center w-2xl" ref={ModalRef}>
            <button onClick={()=>onClose()}>close modal</button>
            {children}
          </div>
        </div>
      </>
    )
  );
};

export default Modal;
