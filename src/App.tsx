import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center flex-1 gap-6 px-8 py-8">
        <div className="relative">
          <img src={heroImg} className="w-[170px] relative z-0" alt="" />
          <img 
            src={reactLogo} 
            className="absolute top-[34px] left-0 right-0 mx-auto h-7 z-10 [transform:perspective(2000px)_rotateZ(300deg)_rotateX(44deg)_rotateY(39deg)_scale(1.4)]" 
            alt="React logo" 
          />
          <img 
            src={viteLogo} 
            className="absolute top-[107px] left-0 right-0 mx-auto h-[26px] z-0 [transform:perspective(2000px)_rotateZ(300deg)_rotateX(40deg)_rotateY(39deg)_scale(0.8)]" 
            alt="Vite logo" 
          />
        </div>
        
        <div>
          <h1 className="text-4xl lg:text-5xl font-medium mb-8">Get started</h1>
          <p className="text-base">
            Edit <code className="px-2 py-1 rounded bg-code-bg text-text-h font-mono text-sm">src/App.tsx</code> and save to test{' '}
            <code className="px-2 py-1 rounded bg-code-bg text-text-h font-mono text-sm">HMR</code>
          </p>
        </div>
        
        <button
          type="button"
          onClick={() => setCount((count) => count + 1)}
          className="px-3 py-1.5 rounded-md text-accent bg-accent-bg border-2 border-transparent hover:border-accent-border focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 transition-colors font-mono"
        >
          Count is {count}
        </button>
      </section>

      {/* Divider */}
      <div className="relative w-full h-px bg-border before:content-[''] before:absolute before:-top-1 before:left-0 before:border-5 before:border-transparent before:border-l-border after:content-[''] after:absolute after:-top-1 after:right-0 after:border-5 after:border-transparent after:border-r-border" />

      {/* Next Steps */}
      <section className="flex flex-col lg:flex-row border-t border-border text-left">
        <div className="flex-1 p-8 lg:border-r border-border">
          <svg className="w-[22px] h-[22px] mb-4" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon" />
          </svg>
          <h2 className="text-xl font-medium mb-2">Documentation</h2>
          <p className="text-base mb-8">Your questions, answered</p>
          <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
            <li className="lg:flex-1">
              <a 
                href="https://vite.dev/" 
                target="_blank"
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-social-bg text-text-h no-repeat hover:shadow-lg transition-shadow"
              >
                <img className="h-[18px]" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li className="lg:flex-1">
              <a 
                href="https://react.dev/" 
                target="_blank"
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-social-bg text-text-h no-repeat hover:shadow-lg transition-shadow"
              >
                <img className="w-[18px] h-[18px]" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        
        <div className="flex-1 p-8">
          <svg className="w-[22px] h-[22px] mb-4" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon" />
          </svg>
          <h2 className="text-xl font-medium mb-2">Connect with us</h2>
          <p className="text-base mb-8">Join the Vite community</p>
          <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
            {[
              { name: 'GitHub', href: 'https://github.com/vitejs/vite', icon: 'github-icon' },
              { name: 'Discord', href: 'https://chat.vite.dev/', icon: 'discord-icon' },
              { name: 'X.com', href: 'https://x.com/vite_js', icon: 'x-icon' },
              { name: 'Bluesky', href: 'https://bsky.app/profile/vite.dev', icon: 'bluesky-icon' }
            ].map(({ name, href, icon }) => (
              <li key={name} className="lg:flex-1">
                <a 
                  href={href} 
                  target="_blank"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-social-bg text-text-h no-repeat hover:shadow-lg transition-shadow"
                >
                  <svg className="w-[18px] h-[18px]" role="presentation" aria-hidden="true">
                    <use href={`/icons.svg#${icon}`} />
                  </svg>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Spacer */}
      <div className="h-[48px] lg:h-[88px] border-t border-border" />
    </div>
  )
}

export default App