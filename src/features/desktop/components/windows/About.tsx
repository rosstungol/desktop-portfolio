import gsap from 'gsap'
import { useRef, useState } from 'react'

import { GridBackground } from '@/components/about/GridBackground'
import { ChevronsRight } from '@/components/icons/huge'
import { AboutGrid } from '@/screens/about/AboutGrid'
import { prefersReducedMotion } from '@/utils/prefersReducedMotion'

import { WindowHeader } from '../wrapper/WindowHeader'
import { WindowWrapper } from '../wrapper/WindowWrapper'

function About() {
	const [aboutIntro, setAboutIntro] = useState<boolean>(true)
	const introRef = useRef<HTMLDivElement>(null)

	const handleFadeOut = () => {
		if (prefersReducedMotion()) {
			setAboutIntro(false)
			return
		}

		gsap.to(introRef.current, {
			opacity: 0,
			duration: 0.5,
			ease: 'power3.out',
			onComplete: () => setAboutIntro(false),
		})
	}

	return (
		<>
			<WindowHeader title='About' target='about' />
			<div className='h-225 w-450'>
				<div className='bg-surface h-fit'>
					{aboutIntro && (
						<div
							ref={introRef}
							className='flex-center bg-surface fixed top-13.5 bottom-0 left-0 z-30 w-full'
						>
							<div className='noise grid-bg z-10 h-full w-full flex-col text-center'>
								<h3 className='font-display mt-80 mb-2 text-8xl font-black tracking-tight'>
									Ross Tungol
								</h3>
								<p className='mb-10 text-4xl'>Software Engineer</p>
								<button
									type='button'
									aria-label='Dismiss intro'
									onClick={() => handleFadeOut()}
									className='border-line-strong hover:bg-action hover:text-fg-inverse cursor-pointer border p-2 transition-colors'
								>
									<ChevronsRight size={40} />
								</button>
							</div>
							<GridBackground />
						</div>
					)}
					<AboutGrid />
				</div>
			</div>
		</>
	)
}

export const AboutWindow = WindowWrapper(About, 'about')
