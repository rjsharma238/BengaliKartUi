import React, { useState, useRef } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { getCroppedImg } from '../../utils/cropImage';

const ImageCropper = ({ imageToCrop, onCropComplete, onCancel, aspect = 1 }) => {
    const [crop, setCrop] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const imgRef = useRef(null);

    function onImageLoad(e) {
        const { width, height } = e.currentTarget;
        const newCrop = centerCrop(
            makeAspectCrop(
                {
                    unit: '%',
                    width: 90,
                },
                aspect,
                width,
                height
            ),
            width,
            height
        );
        setCrop(newCrop);
    }

    const handleCrop = async () => {
        if (imgRef.current && crop?.width && crop?.height) {
            setIsLoading(true);
            try {
                // Your utility returns a URL, so we need to fetch the blob from it.
                const croppedImageUrl = await getCroppedImg(imageToCrop, crop);
                const response = await fetch(croppedImageUrl);
                const blob = await response.blob();
                URL.revokeObjectURL(croppedImageUrl); // Clean up the blob URL
                await onCropComplete(blob);
            } catch (error) {
                console.error("Cropping failed:", error);
            }
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60] p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-lg w-full">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Crop Image</h3>
                <div className="max-h-[60vh] overflow-y-auto">
                    <ReactCrop
                        crop={crop}
                        onChange={c => setCrop(c)}
                        aspect={aspect}
                        className="w-full"
                    >
                        <img
                            ref={imgRef}
                            src={imageToCrop}
                            onLoad={onImageLoad}
                            alt="Crop preview"
                            className="w-full"
                        />
                    </ReactCrop>
                </div>
                <div className="flex justify-end space-x-4 mt-6">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 rounded-lg font-semibold bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCrop}
                        disabled={isLoading}
                        className="px-4 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isLoading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                Processing...
                            </>
                        ) : (
                            'Crop & Save'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImageCropper;