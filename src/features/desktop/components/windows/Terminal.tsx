import {
	type KeyboardEvent,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from 'react'

import { resume } from '@/data/constants'
import { downloadResume } from '@/utils/downloadResume'

import { about, help, kitten, skills } from '../../data/constants/terminal'
import { useWindowStore } from '../../stores/window'
import { parseTerminalCommand } from '../../utils/parseTerminalCommand'
import { WindowHeader } from '../wrapper/WindowHeader'
import { WindowWrapper } from '../wrapper/WindowWrapper'

type OutputItem = {
	id: string
	content: ReactNode
}

let nextOutputId = 0
const outputId = () => String(nextOutputId++)

function Prompt({ command }: { command?: string }) {
	return (
		<span className='prompt space-x-2 font-mono'>
			<span className='arrow'>➜</span>
			<span className='tilde mr-2'>~</span>
			{command}
		</span>
	)
}

function Terminal() {
	const [inputValue, setInputValue] = useState<string>('')
	const [output, setOutput] = useState<OutputItem[]>([
		{
			id: outputId(),
			content: (
				<div className='output-section mb-4'>
					<p>
						type <strong>'help'</strong> to view a list of available commands.
					</p>
				</div>
			),
		},
	])
	const terminalIsOpen = useWindowStore(
		(state) => state.windows.terminal.isOpen
	)
	const inputRef = useRef<HTMLInputElement>(null)
	const terminalRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (terminalIsOpen) inputRef.current?.focus()

		const handleClick = () => inputRef.current?.focus()
		const terminal = terminalRef.current

		terminal?.addEventListener('click', handleClick)

		return () => terminal?.removeEventListener('click', handleClick)
	}, [terminalIsOpen])

	const handleEnter = (e: KeyboardEvent<HTMLInputElement>) => {
		e.preventDefault()

		switch (parseTerminalCommand(inputValue)) {
			case 'about':
				setOutput((prev) => [
					...prev,
					{
						id: outputId(),
						content: <Prompt command={inputValue} />,
					},
					{
						id: outputId(),
						content: about,
					},
				])
				break

			case 'skills':
				setOutput((prev) => [
					...prev,
					{
						id: outputId(),
						content: <Prompt command={inputValue} />,
					},
					{
						id: outputId(),
						content: skills,
					},
				])
				break

			case 'cv':
				if (!resume.enabled) {
					setOutput((prev) => [
						...prev,
						{ id: outputId(), content: <Prompt command={inputValue} /> },
						{
							id: outputId(),
							content: `command not found: ${inputValue.trim()}`,
						},
					])
					break
				}
				downloadResume()
				setOutput((prev) => [
					...prev,
					{
						id: outputId(),
						content: <Prompt command={inputValue} />,
					},
				])
				break

			case 'help':
				setOutput((prev) => [
					...prev,
					{
						id: outputId(),
						content: <Prompt command={inputValue} />,
					},
					{
						id: outputId(),
						content: help,
					},
				])
				break

			case 'kitten':
				setOutput((prev) => [
					...prev,
					{
						id: outputId(),
						content: <Prompt command={inputValue} />,
					},
					{
						id: outputId(),
						content: kitten,
					},
				])
				break

			case 'clear':
				setOutput([])
				break

			case 'empty':
				setOutput((prev) => [
					...prev,
					{
						id: outputId(),
						content: <Prompt command={inputValue} />,
					},
				])
				break

			case 'unknown':
				setOutput((prev) => [
					...prev,
					{ id: outputId(), content: <Prompt command={inputValue} /> },
					{
						id: outputId(),
						content: `command not found: ${inputValue.trim()}`,
					},
				])
		}

		setInputValue('')
	}

	return (
		<div ref={terminalRef}>
			<WindowHeader title='Terminal' target='terminal' />
			<div className='terminal h-200'>
				<div className='flex max-h-200 w-200 flex-col-reverse overflow-y-auto p-4 text-xl'>
					<div className='mb-2 flex py-1'>
						<Prompt />
						<input
							name='terminal'
							ref={inputRef}
							type='text'
							value={inputValue}
							spellCheck={false}
							className='terminal-input flex-1 font-mono'
							onChange={(e) => setInputValue(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') handleEnter(e)
							}}
						/>
					</div>
					<output className='font-mono'>
						{output.map((item) => (
							<div key={item.id} className='py-1'>
								{item.content}
							</div>
						))}
					</output>
				</div>
			</div>
		</div>
	)
}

export const TerminalWindow = WindowWrapper(Terminal, 'terminal')
