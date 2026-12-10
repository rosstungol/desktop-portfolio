export function MobileOverlay({
	onWork,
	onContact,
}: {
	onWork: () => void
	onContact: () => void
}) {
	return (
		<>
			<header className='text-fg-bright pointer-events-none fixed top-4 left-4 z-10'>
				<h1 className='font-display text-3xl font-black tracking-tight'>
					Ross Tungol
				</h1>
				<p className='text-lg'>Software Engineer</p>
			</header>

			<nav
				aria-label='Mobile'
				className='glass-bg card-border text-fg fixed bottom-28 left-1/2 z-20 flex w-max -translate-x-1/2 gap-5 rounded-xl px-4 pt-2.5 pb-3 select-none'
			>
				<button
					type='button'
					onClick={onWork}
					className='cursor-pointer font-mono text-sm font-bold md:text-base'
				>
					work
				</button>
				<button
					type='button'
					onClick={onContact}
					className='cursor-pointer font-mono text-sm font-bold md:text-base'
				>
					contact
				</button>
			</nav>
		</>
	)
}
