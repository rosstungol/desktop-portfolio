// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { trapTabKey } from '@/utils/trapTabKey'

const pressTab = (shiftKey = false) =>
	new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true })

afterEach(() => {
	document.body.innerHTML = ''
})

describe('trapTabKey', () => {
	it('counts form fields and ignores tabindex="-1" buttons', () => {
		document.body.innerHTML = `
			<div id="panel">
				<button id="first">first</button>
				<input id="field" />
				<button id="trailing" tabindex="-1">trailing</button>
			</div>
		`
		const panel = document.getElementById('panel')!
		const first = document.getElementById('first')!
		const field = document.getElementById('field')!

		field.focus()
		trapTabKey(pressTab(), panel)
		expect(document.activeElement).toBe(first)

		first.focus()
		trapTabKey(pressTab(true), panel)
		expect(document.activeElement).toBe(field)
	})
})
