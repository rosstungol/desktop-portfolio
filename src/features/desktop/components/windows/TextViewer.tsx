import { useWindowStore } from '../../stores/window'
import { WindowHeader } from '../wrapper/WindowHeader'
import { WindowWrapper } from '../wrapper/WindowWrapper'

function TextViewer() {
	const data = useWindowStore((state) => state.windows.file?.data)

	if (!data) return null

	const { name, fileContent } = data

	return (
		<>
			<WindowHeader title={name} target='file' />
			<div className='bg-surface-window-muted flex max-h-220 min-h-50 w-200 flex-col gap-2 overflow-y-auto rounded-b-2xl px-10 py-16'>
				{fileContent?.image && (
					<div className='flex-center mb-6 max-h-60 w-full overflow-clip rounded'>
						<img src={fileContent.image} alt={name} loading='lazy' />
					</div>
				)}

				{fileContent?.title && (
					<h2 className='mb-6 text-3xl font-bold'>{fileContent.title}</h2>
				)}

				{fileContent?.text && (
					<div className='text-content space-y-8 text-2xl leading-relaxed'>
						{fileContent.text}
					</div>
				)}
			</div>
		</>
	)
}

export const TextWindow = WindowWrapper(TextViewer, 'file')
