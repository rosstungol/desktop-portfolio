import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type KeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'

import { ArrowLeft, Github, Globe } from '@/components/icons/huge'
import { playgroundList, projectsList } from '@/data/constants/projects'
import type { Project } from '@/data/types'
import { IconLink } from '@/features/desktop/components/ui/IconLink'
import { useWindowStore } from '@/features/desktop/stores/window'
import { useIsMobile } from '@/hooks/useIsMobile'
import { cn } from '@/utils/cn'
import { prefersReducedMotion } from '@/utils/prefersReducedMotion'
import { trapTabKey } from '@/utils/trapTabKey'

import { ProjectList } from './ProjectList'

const tabs = [
	{ label: 'Projects', list: projectsList },
	{ label: 'Playground', list: playgroundList },
] as const

type Selection = { project: Project; tab: string }

function isFrontmost(
	windows: Record<
		string,
		{ isOpen: boolean; isMinimized: boolean; zIndex: number }
	>,
	key: string
) {
	const target = windows[key]
	if (!target?.isOpen || target.isMinimized) return false
	return Object.entries(windows).every(
		([id, w]) =>
			id === key || !w.isOpen || w.isMinimized || w.zIndex <= target.zIndex
	)
}

function ProjectDetails({
	open,
	selection,
	onClose,
	onClosed,
}: {
	open: boolean
	selection: Selection | null
	onClose: () => void
	onClosed: () => void
}) {
	const [mounted, setMounted] = useState(false)
	const [container, setContainer] = useState<HTMLElement | null>(null)
	const isMobile = useIsMobile()
	const windows = useWindowStore((state) => state.windows)
	const canTrapTab = isMobile ? open : isFrontmost(windows, 'about')
	const panelRef = useRef<HTMLDivElement | null>(null)
	const backdropRef = useRef<HTMLButtonElement | null>(null)
	const backRef = useRef<HTMLButtonElement | null>(null)
	const previouslyFocusedRef = useRef<HTMLElement | null>(null)

	useLayoutEffect(() => {
		if (!open) return

		previouslyFocusedRef.current = document.activeElement as HTMLElement | null
		setMounted(true)
		setContainer(
			(isMobile
				? document.querySelector<HTMLElement>(
						'[role="dialog"][aria-modal="true"]'
					)
				: document.getElementById('about')) ?? document.body
		)
	}, [open, isMobile])

	useEffect(() => {
		if (!mounted) return

		const handleKeyDown = (event: globalThis.KeyboardEvent) => {
			if (event.key === 'Escape') {
				if (!open) return
				event.preventDefault()
				// Keep the parent bottom sheet from also closing on Escape.
				event.stopImmediatePropagation()
				onClose()
				return
			}

			if (canTrapTab) trapTabKey(event, panelRef.current)
		}

		window.addEventListener('keydown', handleKeyDown, true)
		return () => window.removeEventListener('keydown', handleKeyDown, true)
	}, [mounted, open, onClose, canTrapTab])

	useGSAP(() => {
		const el = panelRef.current
		if (!el) return

		gsap.killTweensOf(el)
		const backdrop = backdropRef.current
		const reduced = prefersReducedMotion()
		const finish = () => {
			setMounted(false)
			onClosed()
			const target = previouslyFocusedRef.current
			if (target?.isConnected) target.focus()
		}

		if (open) {
			if (reduced) {
				gsap.set(el, { xPercent: 0, autoAlpha: 1 })
				if (backdrop) gsap.set(backdrop, { opacity: 1 })
				backRef.current?.focus()
				return
			}

			gsap.fromTo(
				el,
				{ xPercent: 100, autoAlpha: 0 },
				{
					xPercent: 0,
					autoAlpha: 1,
					duration: 0.4,
					ease: 'power3.out',
					onComplete: () => backRef.current?.focus(),
				}
			)
			if (backdrop) {
				gsap.fromTo(
					backdrop,
					{ opacity: 0 },
					{ opacity: 1, duration: 0.4, ease: 'power3.out' }
				)
			}
		} else if (mounted) {
			if (reduced) {
				finish()
				return
			}

			gsap.to(el, {
				xPercent: 100,
				autoAlpha: 0,
				duration: 0.4,
				ease: 'power3.in',
				onComplete: finish,
			})
			if (backdrop) {
				gsap.to(backdrop, {
					opacity: 0,
					duration: 0.4,
					ease: 'power3.in',
				})
			}
		}
	}, [open, mounted, container])

	if (!mounted || !selection || !container) return null

	const { project, tab } = selection

	// shortcut: 3.5rem bottom-sheet / 3.25rem window header offsets, revisit if headers change.
	return createPortal(
		<>
			<button
				ref={backdropRef}
				type='button'
				aria-label='Close project details'
				tabIndex={-1}
				onClick={onClose}
				style={{ opacity: 0 }}
				className='bg-overlay absolute inset-x-0 top-14 bottom-0 z-30 hidden cursor-default lg:top-13 lg:block'
			/>
			<div
				ref={panelRef}
				role='dialog'
				tabIndex={-1}
				aria-label={`${project.title} details`}
				style={{ opacity: 0 }}
				className='bg-surface text-fg-bright lg:border-line absolute top-14 right-0 bottom-0 z-40 flex w-full flex-col shadow-2xl lg:top-13 lg:w-1/2 lg:border-l'
			>
				<div className='border-line border-b p-4'>
					<button
						ref={backRef}
						type='button'
						onClick={onClose}
						className='flex w-fit cursor-pointer items-center gap-1 text-base lg:text-xl'
					>
						<ArrowLeft size={20} />
						Back to {tab}
					</button>
				</div>

				<div className='min-h-0 flex-1 space-y-6 overflow-y-auto p-4'>
					<div className='space-y-3'>
						<h3 className='font-display text-2xl font-bold md:text-4xl'>
							{project.title}
						</h3>
						<img
							src={project.image}
							alt={project.title}
							className='border-line-subtle aspect-video w-full border object-cover'
						/>
						<div className='flex flex-wrap gap-2'>
							{project.tags?.map((item) => (
								<div
									key={item}
									className='bg-action-muted w-fit rounded-full px-3 py-1'
								>
									<p className='text-sm font-semibold lg:text-xl'>{item}</p>
								</div>
							))}
						</div>
					</div>

					<section className='space-y-2'>
						<h4 className='font-display text-lg font-bold md:text-2xl'>
							Overview
						</h4>
						<p className='md:text-xl lg:text-2xl'>{project.description}</p>
					</section>

					<section className='space-y-2'>
						<h4 className='font-display text-lg font-bold md:text-2xl'>
							Links
						</h4>
						<ul className='flex gap-4'>
							{project.github && (
								<li>
									<IconLink
										href={project.github}
										size='sm'
										label='Github'
										target='_blank'
										rel='noopener noreferrer'
										Icon={Github}
									/>
								</li>
							)}
							{project.url && (
								<li>
									<IconLink
										href={project.url}
										size='sm'
										label='URL'
										target='_blank'
										rel='noopener noreferrer'
										Icon={Globe}
									/>
								</li>
							)}
						</ul>
					</section>
				</div>
			</div>
		</>,
		container
	)
}

export function ProjectCard() {
	const [activeTab, setActiveTab] = useState(0)
	const [selection, setSelection] = useState<Selection | null>(null)
	const [detailsOpen, setDetailsOpen] = useState(false)
	const tabsRef = useRef<HTMLDivElement>(null)

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (
			event.key !== 'ArrowRight' &&
			event.key !== 'ArrowLeft' &&
			event.key !== 'Home' &&
			event.key !== 'End'
		)
			return

		event.preventDefault()
		const direction = event.key === 'ArrowRight' ? 1 : -1
		const next =
			event.key === 'Home'
				? 0
				: event.key === 'End'
					? tabs.length - 1
					: (activeTab + direction + tabs.length) % tabs.length
		setActiveTab(next)
		tabsRef.current
			?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
			[next]?.focus()
	}

	const handleSelect = (project: Project) => {
		setSelection({ project, tab: tabs[activeTab].label })
		setDetailsOpen(true)
	}

	return (
		<div className='flex h-full flex-col overflow-hidden' inert={detailsOpen}>
			<div
				ref={tabsRef}
				role='tablist'
				aria-label='Works'
				onKeyDown={handleKeyDown}
				className='font-display flex gap-6 font-bold sm:text-3xl'
			>
				{tabs.map(({ label }, index) => (
					<button
						key={label}
						type='button'
						role='tab'
						id={`works-tab-${index}`}
						aria-controls='works-panel'
						aria-selected={activeTab === index}
						tabIndex={activeTab === index ? 0 : -1}
						onClick={() => setActiveTab(index)}
						className={cn(
							'cursor-pointer border-b-2 transition-colors',
							activeTab === index
								? 'border-line-strong text-fg-bright'
								: 'border-transparent text-fg-muted hover:text-fg'
						)}
					>
						{label}
					</button>
				))}
			</div>

			<div
				id='works-panel'
				role='tabpanel'
				aria-labelledby={`works-tab-${activeTab}`}
				className='-mr-4 min-h-0 flex-1 overflow-y-auto pr-4 sm:-mr-6 sm:pr-6'
			>
				<ProjectList list={tabs[activeTab].list} onSelect={handleSelect} />
			</div>

			<ProjectDetails
				open={detailsOpen}
				selection={selection}
				onClose={() => setDetailsOpen(false)}
				onClosed={() => setSelection(null)}
			/>
		</div>
	)
}
