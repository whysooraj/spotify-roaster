import { Plus_Jakarta_Sans, Space_Grotesk, VT323, Press_Start_2P, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-modern-sans",
    display: "swap",
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    variable: "--font-modern-display",
    display: "swap",
});

const vt323 = VT323({
    subsets: ["latin"],
    variable: "--font-heading",
    weight: "400",
    display: "swap",
});

const pressStart2P = Press_Start_2P({
    subsets: ["latin"],
    variable: "--font-pixel",
    weight: "400",
    display: "swap",
});

const shareTechMono = Share_Tech_Mono({
    subsets: ["latin"],
    variable: "--font-mono",
    weight: "400",
    display: "swap",
});

export const metadata = {
    title: "Spotify Roaster | Your music taste has some explaining to do",
    description: "Connect Spotify. Let us inspect your listening habits. Get a brutally personal roast based on the music you actually play.",
    icons: {
        icon: [
            { url: "/favicon.ico", sizes: "any" },
            { url: "/icon.png", type: "image/png" },
            { url: "/favicon.svg", type: "image/svg+xml" },
        ],
        shortcut: "/favicon.ico",
        apple: "/apple-touch-icon.png",
    },
    openGraph: {
        title: "Spotify Roaster | Your music taste has some explaining to do",
        description: "Connect Spotify. Let us inspect your listening habits. Get a brutally personal roast based on the music you actually play.",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Spotify Roaster | Your music taste has some explaining to do",
        description: "Connect Spotify. Let us inspect your listening habits. Get a brutally personal roast based on the music you actually play.",
    },
};

export default function RootLayout({ children }) {
    return (
        <html
            lang="en"
            className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${vt323.variable} ${pressStart2P.variable} ${shareTechMono.variable} h-full antialiased`}
        >
            <body className="bg-[#121212] text-[#f8f8f6] font-sans min-h-screen selection:bg-[#1db954] selection:text-[#121212] overflow-x-hidden">
                {children}
            </body>
        </html>
    );
}
