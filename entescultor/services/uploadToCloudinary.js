export const uploadToCloudinary = async (file, folder) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append(
    'upload_preset',
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
  )
  formData.append('public_id', `${folder}/${file.name}`)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  ).catch((error) => {
    console.error('Error uploading to Cloudinary:', error)
    throw new Error('No se ha podido subir la imagen a Cloudinary')
  })

  const data = await response.json()
  if (!response.ok || !data.secure_url) {
    const detalle = data && data.error && data.error.message ? `: ${data.error.message}` : ''
    throw new Error(`No se ha podido subir la imagen a Cloudinary${detalle}`)
  }
  return data.secure_url
}
