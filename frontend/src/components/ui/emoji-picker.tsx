import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Smile, Search } from 'lucide-react'

interface EmojiPickerProps {
  value: string
  onChange: (emoji: string) => void
  label?: string
}

const EMOJI_CATEGORIES = {
  'Objects': ['🤖', '🎯', '💡', '🔧', '📊', '🎨', '📝', '🌟', '🚀', '💭', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎮', '🎲', '🧩', '🎯', '🎳', '🎪', '🎭', '🎨', '🎬'],
  'Nature': ['🌱', '🌲', '🌳', '🌴', '🌵', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🌺', '🌸', '🌼', '🌻', '🌞', '🌝', '🌛', '🌜', '🌚', '🌕', '🌖', '🌗', '🌘'],
  'Animals': ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🐣', '🦆', '🦅', '🦉', '🦇', '🐺'],
  'Food': ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🥑', '🥦', '🥬', '🥒', '🌶️', '🌽', '🥕', '🥔', '🍠'],
  'Activities': ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋'],
  'Travel': ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🚚', '🚛', '🚜', '🛴', '🚲', '🛵', '🏍️', '🚨', '🚔', '🚍', '🚘', '🚖', '🚡', '🚠', '🚟'],
  'Symbols': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️']
}

export default function EmojiPicker({ value, onChange, label = 'Icon' }: EmojiPickerProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [customEmoji, setCustomEmoji] = useState(value)

  const handleCustomEmojiChange = (emoji: string) => {
    setCustomEmoji(emoji)
    if (emoji.length > 0) {
      onChange(emoji)
    }
  }

  const handleEmojiClick = (emoji: string) => {
    onChange(emoji)
    setCustomEmoji(emoji)
  }

  const filteredEmojis = Object.entries(EMOJI_CATEGORIES).reduce((acc, [category, emojis]) => {
    const filtered = emojis.filter(emoji => 
      emoji.includes(searchQuery) || category.toLowerCase().includes(searchQuery.toLowerCase())
    )
    if (filtered.length > 0) {
      acc[category] = filtered
    }
    return acc
  }, {} as Record<string, string[]>)

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      
      {/* Custom Emoji Input */}
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 flex items-center justify-center text-xl border border-border rounded-md">
          {value || '?'}
        </div>
        <Input
          type="text"
          value={customEmoji}
          onChange={(e) => handleCustomEmojiChange(e.target.value)}
          placeholder="Enter emoji"
          className="flex-1"
          maxLength={2}
        />
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon">
              <Smile className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 max-h-96 overflow-y-auto">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search emojis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Emoji Categories */}
              {Object.entries(filteredEmojis).map(([category, emojis]) => (
                <div key={category}>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">{category}</h4>
                  <div className="grid grid-cols-8 gap-1">
                    {emojis.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => handleEmojiClick(emoji)}
                        className={`aspect-square flex items-center justify-center text-lg rounded-md border transition-colors ${
                          value === emoji
                            ? 'border-primary bg-primary/10'
                            : 'border-transparent hover:bg-accent'
                        }`}
                        title={emoji}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Quick Preset Emojis */}
      <div className="grid grid-cols-8 gap-1">
        {['🤖', '🎯', '💡', '🔧', '📊', '🎨', '📝', '🌟', '🚀', '💭', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧'].map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => handleEmojiClick(emoji)}
            className={`aspect-square flex items-center justify-center text-lg rounded-md border transition-colors ${
              value === emoji
                ? 'border-primary bg-primary/10'
                : 'border-transparent hover:bg-accent'
            }`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
} 