import React, { useState } from "react"
import Modal from "react-modal"

import style from "./imageGallery.module.css"

const ImageGallery = ({ imageUrls }: { imageUrls: string[] }) => {
  const [selectedImage, setSelectedImage] = useState<string>()
  const closeModal = () => setSelectedImage(undefined)

  return (
    <div className="flex flex-wrap justify-center">
      {imageUrls.map((url, index) => (
        <button key={url} className="m-2" type="button" onClick={() => setSelectedImage(url)}>
          <img alt={`Image ${index + 1}`} className="max-h-300 w-auto" src={url} />
        </button>
      ))}
      <Modal
        className={style.modalContent}
        isOpen={selectedImage !== undefined}
        overlayClassName={style.modalOverlay}
        onRequestClose={closeModal}
      >
        <div className="relative">
          <button aria-label="Close" className="absolute top-2 right-2 text-2xl text-black" onClick={closeModal}>&times;</button>
          <img alt="Zoomed" className="max-h-full max-w-full" src={selectedImage} />
        </div>
      </Modal>
    </div>
  )
}

export default ImageGallery
