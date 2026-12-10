import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
	lazy,
	startTransition,
	Suspense,
	useCallback,
	useEffect,
	useRef,
	useState,
	ViewTransition,
} from 'react'

import { BottomSheetModal } from './components/ui/BottomSheetModal'
import type { SceneState } from './data/types'
import { MobileOverlay } from './features/workplace/components/ui/MobileOverlay'
import { MobileToast } from './features/workplace/components/ui/MobileToast'
import { SceneControls } from './features/workplace/components/ui/SceneControls'
import { SceneInstruction } from './features/workplace/components/ui/SceneInstruction'
import { CAMERA_CONFIG } from './features/workplace/sceneConfig'
import {
	shouldRenderClickToStart,
	shouldRenderSceneControls,
} from './features/workplace/utils/sceneState'
import {
	closeWork,
	completeWorkFocus,
	initialWorkState,
	requestWork,
	type WorkState,
} from './features/workplace/utils/workState'
import { useIsMobile } from './hooks/useIsMobile'
import { AboutGrid } from './screens/about/AboutGrid'
import { LoadingScreen } from './screens/loading/LoadingScreen'
import { prefersReducedMotion } from './utils/prefersReducedMotion'

const WorkplaceScene = lazy(
	() => import('./features/workplace/components/scene/WorkplaceScene')
)
const ContactScreen = lazy(() =>
	import('./screens/contact/ContactScreen').then((module) => ({
		default: module.ContactScreen,
	}))
)

type SheetKind = 'work' | 'contact'

export function App() {
	const [sceneState, setSceneState] = useState<SceneState>('loading')
	const [progress, setProgress] = useState(0)
	const [orbitActive, setOrbitActive] = useState(false)
	const [sheet, setSheet] = useState<{ kind: SheetKind | null } & WorkState>({
		kind: null,
		...initialWorkState,
	})
	const [showMobileToast, setShowMobileToast] = useState(false)
	const dimRef = useRef<HTMLDivElement | null>(null)
	const isMobile = useIsMobile()
	const sheetOpen = sheet.open

	const handleFocus = () => startTransition(() => setSceneState('focus'))
	const handleIdle = () => startTransition(() => setSceneState('idle'))

	const openSheet = (kind: SheetKind) => {
		if (sheet.open || (sheet.kind === kind && sheet.requested)) return
		const next = requestWork(sheet, sceneState)
		setSheet({ kind, ...next })
		if (next.requested) handleFocus()
	}

	const handleSheetClose = () => {
		setSheet((state) => ({ ...state, ...closeWork() }))
		handleIdle()
	}

	const handleFocusComplete = useCallback(() => {
		setSheet((state) =>
			state.requested
				? { ...state, ...completeWorkFocus(state, isMobile) }
				: state
		)
	}, [isMobile])

	const handleIntroComplete = useCallback(() => {
		if (isMobile) setShowMobileToast(true)
	}, [isMobile])

	useGSAP(() => {
		const el = dimRef.current
		if (!el || !isMobile) return

		const show = sheet.requested || sheet.open
		gsap.killTweensOf(el)
		if (prefersReducedMotion()) {
			gsap.set(el, { opacity: show ? 1 : 0 })
			return
		}

		gsap.to(el, {
			opacity: show ? 1 : 0,
			...(show ? CAMERA_CONFIG.focus : CAMERA_CONFIG.pullBack),
		})
	}, [isMobile, sheet.requested, sheet.open])

	useEffect(() => {
		if (!isMobile) {
			setShowMobileToast(false)
			setSheet({ kind: null, ...initialWorkState })
		}
	}, [isMobile])

	const showSceneInstruction = shouldRenderClickToStart(sceneState, isMobile)
	const canStart = showSceneInstruction && !orbitActive

	return (
		<main inert={isMobile && sheetOpen}>
			{sceneState === 'loading' && (
				<ViewTransition>
					<div className='viewport-overlay z-30'>
						<LoadingScreen
							progress={progress}
							onLoaded={() => startTransition(() => setSceneState('start'))}
						/>
					</div>
				</ViewTransition>
			)}

			{showSceneInstruction && (
				<SceneInstruction
					text={
						orbitActive ? 'drag the scene to orbit' : 'click anywhere to start'
					}
				/>
			)}

			{shouldRenderSceneControls(sceneState, isMobile) && (
				<SceneControls
					sceneState={sceneState}
					orbitActive={orbitActive}
					onFocus={handleFocus}
					onIdle={handleIdle}
					onOrbitToggle={() => setOrbitActive((active) => !active)}
				/>
			)}

			<div
				className='h-dvh w-full'
				onClick={canStart ? handleFocus : undefined}
			>
				<WorkplaceScene
					sceneState={sceneState}
					orbitActive={orbitActive}
					onFocus={canStart ? handleFocus : undefined}
					onFocusComplete={handleFocusComplete}
					onIntroComplete={handleIntroComplete}
					onProgress={setProgress}
				/>
			</div>

			{isMobile && (
				<div
					ref={dimRef}
					className='bg-overlay pointer-events-none fixed inset-0 z-[15]'
					style={{ opacity: 0 }}
				/>
			)}

			{isMobile && sceneState !== 'loading' && (
				<MobileOverlay
					onWork={() => openSheet('work')}
					onContact={() => openSheet('contact')}
				/>
			)}
			{isMobile && showMobileToast && <MobileToast />}

			{isMobile && (
				<BottomSheetModal
					open={sheet.kind === 'work' && sheetOpen}
					title='Work'
					onClose={handleSheetClose}
				>
					<AboutGrid />
				</BottomSheetModal>
			)}
			{isMobile && (
				<BottomSheetModal
					open={sheet.kind === 'contact' && sheetOpen}
					title='Contact'
					onClose={handleSheetClose}
				>
					<Suspense fallback={null}>
						<ContactScreen />
					</Suspense>
				</BottomSheetModal>
			)}
		</main>
	)
}
