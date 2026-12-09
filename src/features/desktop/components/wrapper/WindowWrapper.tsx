import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { useEffect, useRef } from 'react'
import { useShallow } from 'zustand/react/shallow'

import type { SceneState } from '@/data/types'
import { prefersReducedMotion } from '@/utils/prefersReducedMotion'

import type { WindowKey } from '../../data/types'
import { useWindowStore } from '../../stores/window'

gsap.registerPlugin(Draggable)

export function WindowWrapper<P extends object>(
	Component: React.ComponentType<P>,
	windowKey: WindowKey
) {
	const Wrapped = (props: P & { sceneState?: SceneState }) => {
		const { sceneState } = props
		const { windows, focusWindow } = useWindowStore(
			useShallow((state) => ({
				windows: state.windows,
				focusWindow: state.focusWindow,
			}))
		)
		const ref = useRef<HTMLDivElement | null>(null)
		const { isOpen, isMinimized, zIndex } = windows[windowKey]

		useGSAP(() => {
			const el = ref.current

			if (!el) return

			gsap.killTweensOf(el)

			const reduced = prefersReducedMotion()

			if (isMinimized) {
				if (reduced) {
					el.style.display = 'none'
					return
				}

				gsap.to(el, {
					scale: 0.5,
					opacity: 0,
					duration: 0.2,
					ease: 'power2.in',
					onComplete: () => {
						el.style.display = 'none'
					},
				})
			} else {
				el.style.display = 'block'

				if (reduced) {
					gsap.set(el, { scale: 1, opacity: 1, y: 0 })
					return
				}

				gsap.fromTo(
					el,
					{
						scale: 0.8,
						opacity: 0,
						y: 40,
					},
					{
						scale: 1,
						opacity: 1,
						y: 0,
						duration: 0.3,
						ease: 'power3.out',
					}
				)
			}
		}, [isOpen, isMinimized])

		// Plain useEffect (not useGSAP): useGSAP with a dependencies array defers
		// its cleanup to unmount, so a Draggable created while focused would
		// survive into `idle` and keep swallowing clicks.
		useEffect(() => {
			// Windows are only draggable while the desktop is focused; outside
			// `focus` clicks on a window should reach the container's
			// click-to-focus instead of starting a drag.
			if (sceneState !== 'focus') return

			const el = ref.current

			if (!el) return

			const [instance] = Draggable.create(el, {
				onPress: () => focusWindow(windowKey),
				bounds: '.desktop-container',
				dragClickables: false,
				allowEventDefault: true,
			})

			return () => {
				instance.kill()
			}
		}, [sceneState])

		const windowPosition = {
			zIndex,
			top:
				windowKey === 'about' ? '40px' : windowKey === 'resume' ? '0' : '100px',
		}

		return (
			<section
				id={windowKey}
				ref={ref}
				style={windowPosition}
				className='glass-bg card-border bg-surface-window text-fg absolute left-1/2 min-h-50 min-w-125 -translate-x-1/2 overflow-hidden rounded-2xl shadow-xl'
			>
				<Component {...props} />
			</section>
		)
	}

	Wrapped.displayName = `WindowWrapper(${Component.displayName || Component.name || 'Component'})`

	return Wrapped
}
