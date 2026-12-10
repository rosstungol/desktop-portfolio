const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function trapTabKey(
	event: KeyboardEvent,
	panel: HTMLElement | null
): void {
	if (event.key !== 'Tab' || !panel) return

	const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
		(el) => el.tabIndex >= 0
	)
	if (!focusable.length) {
		event.preventDefault()
		panel.focus()
		return
	}

	const first = focusable[0]
	const last = focusable[focusable.length - 1]

	if (!panel.contains(document.activeElement)) {
		event.preventDefault()
		first.focus()
	} else if (event.shiftKey && document.activeElement === first) {
		event.preventDefault()
		last.focus()
	} else if (!event.shiftKey && document.activeElement === last) {
		event.preventDefault()
		first.focus()
	}
}
