'use client'

import { User, Phone, Share2, Palette, FileText } from 'lucide-react'

const tabs = [
  { id: 'basic',      label: 'Basic Info',  mobileLabel: 'Basic',   icon: User      },
  { id: 'contact',    label: 'Contact',      mobileLabel: 'Contact', icon: Phone     },
  { id: 'social',     label: 'Social Links', mobileLabel: 'Links',   icon: Share2    },
  { id: 'appearance', label: 'Appearance',   mobileLabel: 'Style',   icon: Palette   },
  { id: 'resume',     label: 'Resume',       mobileLabel: 'Resume',  icon: FileText  },
] as const

export type TabId = (typeof tabs)[number]['id']

interface ProfileTabsProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

export default function ProfileTabs({ activeTab, onTabChange }: ProfileTabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-zinc-200 dark:border-zinc-800">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-0.5 whitespace-nowrap border-b-2 px-3 py-2 text-xs font-medium transition-colors sm:flex-row sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
              isActive
                ? 'border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="sm:hidden">{tab.mobileLabel}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
