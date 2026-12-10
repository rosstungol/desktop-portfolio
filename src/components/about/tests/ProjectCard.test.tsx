// @vitest-environment happy-dom
import { useGSAP } from '@gsap/react'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from '@testing-library/react'
import gsap from 'gsap'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { ProjectCard } from '@/components/about/ProjectCard'

gsap.registerPlugin(useGSAP)

let reducedMotion = false

beforeEach(() => {
	reducedMotion = false
	vi.spyOn(window, 'matchMedia').mockImplementation(
		() => ({ matches: reducedMotion }) as MediaQueryList
	)
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('ProjectCard', () => {
	it('switches the works list between Project and Playground tabs', () => {
		render(<ProjectCard />)

		expect(screen.getByText('rosstungol.com')).toBeTruthy()
		expect(screen.queryByText('low orbit')).toBeNull()

		fireEvent.click(screen.getByRole('tab', { name: 'Playground' }))

		expect(screen.getByText('low orbit')).toBeTruthy()
		expect(screen.queryByText('rosstungol.com')).toBeNull()
		expect(
			screen
				.getByRole('tab', { name: 'Playground' })
				.getAttribute('aria-selected')
		).toBe('true')
	})

	it('moves focus and selection with arrow keys within one tab stop', () => {
		render(<ProjectCard />)

		const project = screen.getByRole('tab', { name: 'Projects' })
		const playground = screen.getByRole('tab', { name: 'Playground' })
		expect(project.tabIndex).toBe(0)
		expect(playground.tabIndex).toBe(-1)

		project.focus()
		fireEvent.keyDown(project, { key: 'ArrowRight' })

		expect(document.activeElement).toBe(playground)
		expect(project.tabIndex).toBe(-1)
		expect(playground.tabIndex).toBe(0)
		expect(playground.getAttribute('aria-selected')).toBe('true')
		expect(screen.getByText('low orbit')).toBeTruthy()

		fireEvent.keyDown(playground, { key: 'ArrowLeft' })

		expect(document.activeElement).toBe(project)
		expect(project.getAttribute('aria-selected')).toBe('true')
	})

	it('opens a project in the details sheet with the tab name', () => {
		reducedMotion = true
		render(<ProjectCard />)

		fireEvent.click(
			screen.getByRole('button', { name: 'View rosstungol.com details' })
		)

		const dialog = screen.getByRole('dialog', {
			name: 'rosstungol.com details',
		})
		expect(dialog).toBeTruthy()
		expect(
			within(dialog).getByRole('img', { name: 'rosstungol.com' })
		).toBeTruthy()
		expect(
			screen.getByRole('button', { name: 'Back to Projects' })
		).toBeTruthy()
		expect(
			screen.getByRole('heading', { level: 3, name: 'rosstungol.com' })
		).toBeTruthy()
		expect(screen.getByRole('heading', { name: 'Overview' })).toBeTruthy()
		expect(screen.getByRole('heading', { name: 'Links' })).toBeTruthy()
		expect(screen.getByText(/This is my portfolio/)).toBeTruthy()
		expect(screen.getByRole('link', { name: 'Github' })).toBeTruthy()
	})

	it('uses the Playground tab name in the details sheet', () => {
		reducedMotion = true
		render(<ProjectCard />)

		fireEvent.click(screen.getByRole('tab', { name: 'Playground' }))
		fireEvent.click(
			screen.getByRole('button', { name: 'View low orbit details' })
		)

		expect(
			screen.getByRole('button', { name: 'Back to Playground' })
		).toBeTruthy()
	})

	it('traps Tab focus within the details sheet', () => {
		reducedMotion = true
		render(<ProjectCard />)

		fireEvent.click(
			screen.getByRole('button', { name: 'View rosstungol.com details' })
		)

		const dialog = screen.getByRole('dialog', {
			name: 'rosstungol.com details',
		})
		const back = within(dialog).getByRole('button', {
			name: 'Back to Projects',
		})
		const links = within(dialog).getAllByRole('link')
		const last = links[links.length - 1]

		last.focus()
		fireEvent.keyDown(window, { key: 'Tab' })
		expect(document.activeElement).toBe(back)

		fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
		expect(document.activeElement).toBe(last)
	})

	it('closes the details sheet from the back button', () => {
		reducedMotion = true
		render(<ProjectCard />)

		fireEvent.click(
			screen.getByRole('button', { name: 'View rosstungol.com details' })
		)
		fireEvent.click(screen.getByRole('button', { name: 'Back to Projects' }))

		expect(screen.queryByRole('dialog')).toBeNull()
	})

	it('closes the details sheet on Escape', () => {
		reducedMotion = true
		render(<ProjectCard />)

		fireEvent.click(
			screen.getByRole('button', { name: 'View rosstungol.com details' })
		)
		fireEvent.keyDown(window, { key: 'Escape' })

		expect(screen.queryByRole('dialog')).toBeNull()
	})

	it('jumps to the first and last tab with Home and End', () => {
		render(<ProjectCard />)

		const project = screen.getByRole('tab', { name: 'Projects' })
		const playground = screen.getByRole('tab', { name: 'Playground' })

		project.focus()
		fireEvent.keyDown(project, { key: 'End' })
		expect(document.activeElement).toBe(playground)

		fireEvent.keyDown(playground, { key: 'Home' })
		expect(document.activeElement).toBe(project)
	})
})
