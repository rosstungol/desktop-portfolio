import { useShallow } from 'zustand/react/shallow'

import type { WindowKey } from '@/features/desktop/data/types'
import { useWindowStore } from '@/features/desktop/stores/window'

export function WindowControls({ target }: { target: WindowKey }) {
	const { minimizeWindow, closeWindow } = useWindowStore(
		useShallow((state) => ({
			minimizeWindow: state.minimizeWindow,
			closeWindow: state.closeWindow,
		}))
	)

	return (
		<div className='flex gap-3'>
			<button
				type='button'
				className='bg-danger size-5 rounded-full'
				aria-label='Close window'
				title='Close window'
				onClick={() => closeWindow(target)}
			/>
			<button
				type='button'
				className='bg-warning size-5 rounded-full'
				aria-label='Minimize window'
				title='Minimize window'
				onClick={() => minimizeWindow(target)}
			/>
			<button
				type='button'
				className='bg-success size-5 cursor-not-allowed rounded-full opacity-50'
				aria-label='Maximize unavailable'
				title='Maximize unavailable'
				disabled={true}
			/>
		</div>
	)
}
