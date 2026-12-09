import { ContactScreen } from '@/screens/contact/ContactScreen'

import { WindowHeader } from '../wrapper/WindowHeader'
import { WindowWrapper } from '../wrapper/WindowWrapper'

function Contact() {
	return (
		<>
			<WindowHeader title='Contact' target='contact' />
			<ContactScreen />
		</>
	)
}

export default WindowWrapper(Contact, 'contact')
