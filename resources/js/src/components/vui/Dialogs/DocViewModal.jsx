
import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

export default function DocViewModal({open, onClose, title='View Document', docData={type:'', url:''}}){
  if (!open) return null;

    const [type, setType] = useState(docData.type);
    const [url, setUrl] = useState(docData.url);

    const imageExt = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'tiff', 'ico'];

    useEffect(() => {
        if(!type && type==''){
            const extension = url.split(/[#?]/)[0].split('.').pop().trim();
            setType(extension);
        }
        
    }, [docData]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <button onClick={onClose} className="text-gray-600 hover:text-gray-800">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="py-5 flex justify-center items-center">
                    {
                        docData && type!='pdf' &&
                        <img src={docData.url} alt="image" style={{maxHeight:"400px"}}/>
                    }
                    {
                        docData && type=='pdf' &&
                        <iframe
                            src={docData.url}
                            width="100%"
                            height="500px"
                            style={{ height: '500px',border: 'none' }}
                            title="PDF Viewer"
                        />
                    }
                </div>
            </div>
        </div>
    );
}