'use client';

import React from 'react';
import ModernObsidianView from '@/components/ModernObsidianView';

export default function ShareClientView({ id, roastData }) {
    return (
        <div className="min-h-screen bg-[#121212] text-[#f8f8f6] flex flex-col items-center justify-start p-3 sm:p-6 relative">
            <div className="relative z-10 w-full max-w-[860px] my-4 sm:my-8">
                <ModernObsidianView
                    roastId={id}
                    roastData={roastData}
                    isOwner={false}
                />
            </div>
        </div>
    );
}
