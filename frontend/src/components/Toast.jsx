import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const bgColor = type === 'error' ? 'bg-red-100 border-red-400 text-red-700' : 'bg-green-100 border-green-400 text-green-700';

    return (
        <div className="fixed top-4 right-4 z-50">
            <div className={`border rounded-md px-4 py-3 shadow-lg ${bgColor}`}>
                <div className="flex items-center">
                    <div className="flex-1">
                        <p className="text-sm font-medium">{message}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="ml-4 text-gray-400 hover:text-gray-600"
                    >
                        ×
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Toast;