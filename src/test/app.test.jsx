import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ImpactPill from '../components/ImpactPill.jsx'
import StatusPill from '../components/StatusPill.jsx'
import Checkbox from '../components/Checkbox.jsx'
import TaggingModal from '../components/TaggingModal.jsx'
import { seedMessages, TOXICITY_TYPES, IMPACT_LEVELS, IMPACT_META } from '../data/messages.js'

describe('Seed data', () => {
  it('has at least 100 messages', () => {
    expect(seedMessages.length).toBeGreaterThanOrEqual(100)
  })

  it('every message starts as untagged', () => {
    expect(seedMessages.every((m) => m.status === 'untagged')).toBe(true)
  })

  it('every message has a unique numeric id', () => {
    const ids = new Set(seedMessages.map((m) => m.id))
    expect(ids.size).toBe(seedMessages.length)
  })

  it('every message has loggedBy and message fields', () => {
    for (const m of seedMessages) {
      expect(typeof m.loggedBy).toBe('string')
      expect(m.loggedBy.length).toBeGreaterThan(0)
      expect(typeof m.message).toBe('string')
      expect(m.message.length).toBeGreaterThan(0)
    }
  })
})

describe('ImpactPill', () => {
  it('renders impact label in uppercase', () => {
    render(<ImpactPill impact="High" />)
    expect(screen.getByText('High')).toBeInTheDocument()
  })

  it('returns nothing when impact is null', () => {
    const { container } = render(<ImpactPill impact={null} />)
    expect(container.firstChild).toBeNull()
  })

  it('applies critical class for Critical impact', () => {
    const { container } = render(<ImpactPill impact="Critical" />)
    expect(container.querySelector('.impact--critical')).not.toBeNull()
  })
})

describe('StatusPill', () => {
  it('shows "Untagged" for untagged status', () => {
    render(<StatusPill status="untagged" />)
    expect(screen.getByText('Untagged')).toBeInTheDocument()
  })

  it('shows "Processed" for tagged status', () => {
    render(<StatusPill status="tagged" />)
    expect(screen.getByText('Processed')).toBeInTheDocument()
  })

  it('shows "Invalid" for invalid status', () => {
    render(<StatusPill status="invalid" />)
    expect(screen.getByText('Invalid')).toBeInTheDocument()
  })
})

describe('Checkbox', () => {
  it('calls onChange when clicked', () => {
    const fn = vi.fn()
    render(<Checkbox checked={false} onChange={fn} ariaLabel="test" />)
    fireEvent.click(screen.getByLabelText('test'))
    expect(fn).toHaveBeenCalled()
  })

  it('reflects checked state via aria-checked', () => {
    render(<Checkbox checked={true} onChange={() => {}} ariaLabel="test" />)
    expect(screen.getByLabelText('test')).toHaveAttribute('aria-checked', 'true')
  })

  it('reflects indeterminate state via aria-checked="mixed"', () => {
    render(<Checkbox checked={false} indeterminate={true} onChange={() => {}} ariaLabel="test" />)
    expect(screen.getByLabelText('test')).toHaveAttribute('aria-checked', 'mixed')
  })

  it('supports keyboard activation (Space)', () => {
    const fn = vi.fn()
    render(<Checkbox checked={false} onChange={fn} ariaLabel="kb" />)
    fireEvent.keyDown(screen.getByLabelText('kb'), { key: ' ' })
    expect(fn).toHaveBeenCalled()
  })
})

describe('TaggingModal', () => {
  const baseProps = {
    toxicityTypes: TOXICITY_TYPES,
    impactLevels: IMPACT_LEVELS,
    impactMeta: IMPACT_META,
    onSubmit: vi.fn(),
    onClose: vi.fn()
  }

  const sampleMessage = {
    id: 1,
    loggedBy: 'player_test',
    message: 'This is a test message',
    status: 'untagged',
    toxicityTypes: [],
    customToxicityType: null,
    impact: null,
    comment: ''
  }

  it('renders the message and reporter in read-only fields', () => {
    render(<TaggingModal {...baseProps} messages={[sampleMessage]} />)
    expect(screen.getByText('This is a test message')).toBeInTheDocument()
    expect(screen.getByText('player_test')).toBeInTheDocument()
  })

  it('blocks submission without required fields', () => {
    const onSubmit = vi.fn()
    render(<TaggingModal {...baseProps} onSubmit={onSubmit} messages={[sampleMessage]} />)
    fireEvent.click(screen.getByText('Submit Tag'))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText(/Select at least one toxicity type/i)).toBeInTheDocument()
    expect(screen.getByText(/Select an impact level/i)).toBeInTheDocument()
  })

  it('submits with valid toxicity type and impact', () => {
    const onSubmit = vi.fn()
    render(<TaggingModal {...baseProps} onSubmit={onSubmit} messages={[sampleMessage]} />)
    fireEvent.click(screen.getByText('Harassment'))
    fireEvent.click(screen.getByText('High'))
    fireEvent.click(screen.getByText('Submit Tag'))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      toxicityTypes: ['Harassment'],
      impact: 'High',
      customToxicityType: null
    }))
  })

  it('supports custom toxicity type', () => {
    const onSubmit = vi.fn()
    render(<TaggingModal {...baseProps} onSubmit={onSubmit} messages={[sampleMessage]} />)
    fireEvent.click(screen.getByText('+ Custom'))
    const input = screen.getByPlaceholderText(/Specify custom/i)
    fireEvent.change(input, { target: { value: 'Real-world threat' } })
    fireEvent.click(screen.getByText('Critical'))
    fireEvent.click(screen.getByText('Submit Tag'))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      customToxicityType: 'Real-world threat',
      impact: 'Critical'
    }))
  })

  it('shows bulk mode headline when multiple messages are passed', () => {
    const msgs = [sampleMessage, { ...sampleMessage, id: 2, loggedBy: 'player_two' }]
    render(<TaggingModal {...baseProps} messages={msgs} />)
    expect(screen.getByText(/2 messages selected for batch tagging/i)).toBeInTheDocument()
    expect(screen.getByText(/Submit Batch Tag/i)).toBeInTheDocument()
  })

  it('closes when cancel is clicked', () => {
    const onClose = vi.fn()
    render(<TaggingModal {...baseProps} onClose={onClose} messages={[sampleMessage]} />)
    fireEvent.click(screen.getByText('Cancel'))
    expect(onClose).toHaveBeenCalled()
  })
})
