import React from 'react'
import { ModeToggle } from '../ModeToggle'

export default function Header() {
  return (
    <div className='flex justify-between items-center p-4'>
        <div className='flex items-center gap-2'>
          <h1 className='text-2xl font-bold'>Supa-Next</h1>
        </div>
        <div className='flex items-center gap-2'>
          <ModeToggle />
        </div>
    </div>
  )
}
