
import React from 'react';

const IconProps = {
    className: "w-5 h-5",
    viewBox: "0 0 20 20",
    fill: "currentColor"
};

const StrokeIconProps = {
    className: "w-5 h-5",
    fill:"none", 
    viewBox:"0 0 24 24", 
    strokeWidth:1.5,
    stroke:"currentColor"
};

export const icons = {
    Trash: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193v-.443A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" /></svg>),
    Edit: (props: {className?: string}) => (<svg {...IconProps} {...props}><path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" /><path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" /></svg>),
    ChevronDown: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M5.22 8.22a.75.75 0 011.06 0L10 11.94l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.22 9.28a.75.75 0 010-1.06z" clipRule="evenodd" /></svg>),
    ChevronUp: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M14.78 11.78a.75.75 0 01-1.06 0L10 8.06l-3.72 3.72a.75.75 0 01-1.06-1.06l4.25-4.25a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06z" clipRule="evenodd" /></svg>),
    Upload: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M9.47 2.47a.75.75 0 011.06 0l4.25 4.25a.75.75 0 01-1.06 1.06L11 5.06v8.69a.75.75 0 01-1.5 0V5.06L6.78 7.78a.75.75 0 01-1.06-1.06l4.25-4.25zM3.75 13a.75.75 0 01.75.75v.5a2 2 0 002 2h7a2 2 0 002-2v-.5a.75.75 0 011.5 0v.5a3.5 3.5 0 01-3.5 3.5h-7A3.5 3.5 0 013 14.25v-.5a.75.75 0 01.75-.75z" clipRule="evenodd" /></svg>),
    Link: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M8.25 6.25a1.75 1.75 0 113.5 0 1.75 1.75 0 01-3.5 0zM12.5 6.25a3.25 3.25 0 11-6.5 0 3.25 3.25 0 016.5 0zM4.636 10.364a.75.75 0 010 1.06 4.75 4.75 0 006.718 0 .75.75 0 111.06-1.06 6.25 6.25 0 01-8.838 0 .75.75 0 010-1.06zM15.364 9.304a.75.75 0 011.06 0 4.75 4.75 0 010 6.718.75.75 0 11-1.06-1.06 3.25 3.25 0 000-4.596.75.75 0 010-1.06zM4.636 10.364a.75.75 0 01-1.06 0 6.25 6.25 0 010-8.838.75.75 0 011.06 1.06 4.75 4.75 0 000 6.718z" clipRule="evenodd" /></svg>),
    Sparkles: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M9.474 2.113a.75.75 0 011.052 0l1.246 1.482a.75.75 0 00.963.262l1.79-.71a.75.75 0 01.928.928l-.71 1.79a.75.75 0 00.262.963l1.482 1.246a.75.75 0 010 1.052l-1.482 1.246a.75.75 0 00-.262.963l.71 1.79a.75.75 0 01-.928.928l-1.79-.71a.75.75 0 00-.963.262l-1.246 1.482a.75.75 0 01-1.052 0l-1.246-1.482a.75.75 0 00-.963-.262l-1.79.71a.75.75 0 01-.928-.928l.71-1.79a.75.75 0 00-.262-.963l-1.482-1.246a.75.75 0 010-1.052l1.482-1.246a.75.75 0 00.262-.963l-.71-1.79a.75.75 0 01.928-.928l1.79.71a.75.75 0 00.963-.262L9.474 2.113zM15.5 15.5a1 1 0 100-2 1 1 0 000 2zM5.5 4.5a1 1 0 11-2 0 1 1 0 012 0zM4.5 15.5a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg>),
    Spinner: (props: {className?: string}) => (<svg {...IconProps} {...props} fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3a9 9 0 100 18 9 9 0 000-18z" opacity=".25"/><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9" /></svg>),
    Sliders: (props: {className?: string}) => (<svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" /></svg>),
    Export: (props: {className?: string}) => (<svg {...StrokeIconProps} {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>),
    Import: (props: {className?: string}) => (<svg {...StrokeIconProps} {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>),
    Crosshairs: (props: {className?: string}) => (<svg {...StrokeIconProps} {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8m4-4H8m8 8a8 8 0 11-16 0 8 8 0 0116 0z" /></svg>),
    LightBulb: (props: {className?: string}) => (<svg {...IconProps} {...props}><path d="M10 2a6 6 0 00-6 6c0 1.887.454 3.665 1.257 5.234a.75.75 0 01.444.656v2.11c0 .69.56 1.25 1.25 1.25h6c.69 0 1.25-.56 1.25-1.25v-2.11a.75.75 0 01.444-.656A5.99 5.99 0 0016 8a6 6 0 00-6-6zM8 16a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5A.75.75 0 018 16z" /></svg>),
    Eye: (props: {className?: string}) => (<svg {...IconProps} {...props}><path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" /><path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 8.142 2.383 9.336 6.404.179.6.179 1.242 0 1.844A10.004 10.004 0 0110 17c-4.257 0-8.142-2.383-9.336-6.404zM10 5a5 5 0 100 10 5 5 0 000-10z" clipRule="evenodd" /></svg>),
    Check: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>),
    X: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>),
    ChevronLeft: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" /></svg>),
    ChevronRight: (props: {className?: string}) => (<svg {...IconProps} {...props}><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" /></svg>),
};
