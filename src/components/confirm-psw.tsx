import { type ReactNode, useEffect, useRef, useState } from "react"

const PASSWORD_LENGTH = 6
const CASCADE_STEP_MS = 75
const EASE = "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"

const sanitizePin = (value: string) =>
  value.replace(/\D/g, "").slice(0, PASSWORD_LENGTH)

const CheckIcon = ({ className = "h-3.5 w-3.5", strokeWidth = 2.8 }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    className={className}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 8.5L6.5 12L13 4.5" />
  </svg>
)

const XIcon = ({ className = "h-3.5 w-3.5", strokeWidth = 2.8 }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    className={className}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
  >
    <path d="M4 4L12 12M12 4L4 12" />
  </svg>
)

const Caret = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none h-[19px] w-[1px] bg-black animate-[blink_1s_step-end_infinite]"
  />
)

type SlotStatus = "dot" | "correct" | "incorrect" | "exit"

const DotSlot = ({
  status,
  focused,
}: {
  status: SlotStatus
  focused: boolean
}) => (
  <span className="relative flex h-4 w-4 items-center justify-center overflow-hidden">
    <span
      className={`absolute h-[7px] w-[7px] rounded-full ${EASE} ${
        focused ? "bg-black" : "bg-gray-300"
      } ${
        status === "dot"
          ? "translate-y-0 opacity-100"
          : status === "exit"
          ? "-translate-y-3 opacity-0"
          : "translate-y-3 opacity-0"
      }`}
    />
    <span
      className={`absolute flex items-center justify-center text-green-500 ${EASE} ${
        status === "correct"
          ? "translate-y-0 opacity-100"
          : "-translate-y-3 opacity-0"
      }`}
    >
      <CheckIcon />
    </span>
    <span
      className={`absolute flex items-center justify-center text-red-500 ${EASE} ${
        status === "incorrect"
          ? "translate-y-0 opacity-100"
          : "-translate-y-3 opacity-0"
      }`}
    >
      <XIcon />
    </span>
  </span>
)

const PinField = ({
  id,
  label,
  value,
  placeholder,
  isFocused,
  onFocusChange,
  onChange,
  slotCount,
  getSlotStatus,
  trailing,
}: {
  id: string
  label: string
  value: string
  placeholder: string
  isFocused: boolean
  onFocusChange: (focused: boolean) => void
  onChange: (value: string) => void
  slotCount: number
  getSlotStatus: (index: number) => SlotStatus
  trailing?: ReactNode
}) => {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={`relative h-[58px] w-full rounded-[14px] border-[1.75px] bg-white px-5 flex items-center justify-between transition-colors duration-200 cursor-text ${
        isFocused ? "border-black" : "border-gray-200"
      }`}
    >
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={PASSWORD_LENGTH}
        value={value}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        onChange={(e) => onChange(sanitizePin(e.target.value))}
        aria-label={label}
        className="sr-only"
      />

      <div className="relative flex items-center gap-[6px]">
        {slotCount === 0 ? (
          <>
            {isFocused && (
              <span className="absolute -left-[2px] flex items-center">
                <Caret />
              </span>
            )}
            <span className="text-[16px] text-gray-400 select-none">
              {placeholder}
            </span>
          </>
        ) : (
          <>
            {Array.from({ length: slotCount }).map((_, index) => (
              <DotSlot
                key={index}
                status={getSlotStatus(index)}
                focused={isFocused}
              />
            ))}
            {isFocused && value.length < PASSWORD_LENGTH && <Caret />}
          </>
        )}
      </div>

      {trailing}
    </div>
  )
}

const ConfirmPsw = () => {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isTopFocused, setIsTopFocused] = useState(false)
  const [isConfirmFocused, setIsConfirmFocused] = useState(false)
  const [exitingDots, setExitingDots] = useState<number[]>([])

  useEffect(() => {
    if (confirmPassword.length <= password.length) return

    const timer = window.setTimeout(() => {
      const removedIndex = confirmPassword.length - 1
      setExitingDots((prev) => [...prev, removedIndex])
      setConfirmPassword((prev) => prev.slice(0, -1))

      window.setTimeout(() => {
        setExitingDots((prev) => prev.filter((i) => i !== removedIndex))
      }, 240)
    }, CASCADE_STEP_MS)

    return () => window.clearTimeout(timer)
  }, [password, confirmPassword])

  const isComplete =
    password.length === PASSWORD_LENGTH &&
    confirmPassword.length === PASSWORD_LENGTH
  const isMatch = isComplete && password === confirmPassword
  const isMismatch = isComplete && password !== confirmPassword

  const confirmSlotCount = Math.max(
    confirmPassword.length,
    exitingDots.length ? Math.max(...exitingDots) + 1 : 0
  )

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <style>{`@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }`}</style>

      <div className="w-full max-w-[380px] flex flex-col gap-3">
        <label
          htmlFor="confirm-password-input"
          className="text-[17px] font-semibold tracking-tight text-black"
        >
          Confirm password
        </label>

        <PinField
          id="password-input"
          label="Password"
          value={password}
          placeholder="Password"
          isFocused={isTopFocused}
          onFocusChange={setIsTopFocused}
          onChange={setPassword}
          slotCount={password.length}
          getSlotStatus={(index) => {
            if (isTopFocused || confirmPassword[index] === undefined) return "dot"
            return confirmPassword[index] === password[index]
              ? "correct"
              : "incorrect"
          }}
        />

        <PinField
          id="confirm-password-input"
          label="Confirm password"
          value={confirmPassword}
          placeholder="Confirm password"
          isFocused={isConfirmFocused}
          onFocusChange={setIsConfirmFocused}
          onChange={setConfirmPassword}
          slotCount={confirmSlotCount}
          getSlotStatus={(index) =>
            exitingDots.includes(index) || index >= confirmPassword.length
              ? "exit"
              : "dot"
          }
          trailing={
            <span
              aria-live="polite"
              className="relative ml-3 flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full"
            >
              <span
                aria-hidden={!isMatch}
                className={`absolute inset-0 flex items-center justify-center rounded-full bg-green-500 text-white ${EASE} ${
                  isMatch
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-3 opacity-0 pointer-events-none"
                }`}
              >
                <CheckIcon strokeWidth={2.5} />
              </span>
              <span
                aria-hidden={!isMismatch}
                className={`absolute inset-0 flex items-center justify-center rounded-full bg-red-500 text-white ${EASE} ${
                  isMismatch
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-3 opacity-0 pointer-events-none"
                }`}
              >
                <XIcon strokeWidth={2.5} />
              </span>
            </span>
          }
        />
      </div>
    </div>
  )
}

export default ConfirmPsw