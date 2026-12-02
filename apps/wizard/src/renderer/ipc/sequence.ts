import type { StepPosition } from '@/lib/stepPositions'
import { invoke } from './client'

export const getSequence = () => invoke('sequence:get')
export const deleteStep = (index: number) => invoke('sequence:deleteStep', index)
export const moveStepTo = (index: number, to: StepPosition) => invoke('sequence:moveStep', index, to)
export const moveSequenceBlock = (from: number, to: number) => invoke('sequence:moveBlock', from, to)
export const setStepDisabled = (index: number, disabled: boolean) => invoke('sequence:setDisabled', index, disabled)
/** Main asks for the files; null when cancelled. */
export const linkSequenceFile = () => invoke('sequence:link')
export const unlinkSequenceBlock = (block: number) => invoke('sequence:unlink', block)
/** Switch a whole sequence file off or on in this project. */
export const setSequenceBlockDisabled = (block: number, disabled: boolean) => invoke('sequence:setBlockDisabled', block, disabled)
/** Where a new sequence file goes: beside the project, or with `pick` a folder the user chooses (null when cancelled). */
export const newSequenceFolder = (pick: boolean) => invoke('sequence:newFileFolder', pick)
/** Whether a file of that name is already in that folder. */
export const checkNewSequenceFile = (name: string) => invoke('sequence:checkNewFile', name)
export const createSequenceFile = (name: string) => invoke('sequence:create', name)
/** Link the file of that name already in that folder; null when it is of a newer format. */
export const linkNewSequenceFile = (name: string) => invoke('sequence:linkNewFile', name)
/** Main asks for the file of a block that was not found; null when cancelled. */
export const locateSequenceFile = (block: number) => invoke('sequence:locate', block)
/** Write a file deleted while open back to where it was. */
export const restoreSequenceFile = (block: number) => invoke('sequence:restore', block)
/** Main asks where the file goes; null when cancelled. */
export const saveSequenceFileAs = (block: number) => invoke('sequence:saveAs', block)
