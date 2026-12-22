import { useState } from 'react'

import {
  applyIdentity,
  currentIdentity,
  identities,
  type IdentityId,
} from '~/lib/identity'
import '~/ui/identity-picker.css'

/** Screen-only switch between the book's visual identities. Never printed. */
const IdentityPicker = () => {
  const [identity, setIdentity] = useState<IdentityId>(currentIdentity)

  const choose = (id: IdentityId) => {
    applyIdentity(id)
    setIdentity(id)
  }

  return (
    <label className="screen-only identity-picker">
      <span>Visual</span>
      <select
        onChange={event => choose(event.target.value as IdentityId)}
        value={identity}
      >
        {identities.map(option => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  )
}

export default IdentityPicker
