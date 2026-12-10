import type { MouseEvent } from 'react'

import { File, SquareArrowOutUpRight } from '@/components/icons/huge'
import { aboutText, resume, socialLinks } from '@/data/constants'
import { useWindowStore } from '@/features/desktop/stores/window'
import { useIsMobile } from '@/hooks/useIsMobile'

const linkClassName = 'flex w-fit items-center gap-1 text-base lg:text-xl'

export function SidebarCard() {
	const openWindow = useWindowStore((state) => state.openWindow)
	const isMobile = useIsMobile()

	const handleResumeClick = (event: MouseEvent<HTMLAnchorElement>) => {
		if (isMobile) return

		event.preventDefault()
		openWindow('resume')
	}

	return (
		<div className='flex h-full flex-col gap-2 overflow-hidden'>
			<header>
				<h3 className='font-display text-3xl font-black tracking-tight md:text-4xl'>
					Ross Tungol
				</h3>
			</header>

			<div className='mb-2'>
				{aboutText.map((item) => (
					<p key={item} className='text-pretty md:text-2xl'>
						{item}
					</p>
				))}
			</div>

			<ul className='mt-auto flex flex-wrap gap-4 lg:flex-col lg:gap-2'>
				{socialLinks.map(({ link, label }) => (
					<li key={label}>
						<a
							href={link}
							className={linkClassName}
							target='_blank'
							rel='noopener noreferrer'
						>
							{label}
							<SquareArrowOutUpRight size={20} />
						</a>
					</li>
				))}
				{resume.enabled && (
					<li>
						<a
							href={resume.filePath}
							className={linkClassName}
							target='_blank'
							rel='noopener noreferrer'
							onClick={handleResumeClick}
						>
							Resume
							<File size={20} />
						</a>
					</li>
				)}
			</ul>
		</div>
	)
}
