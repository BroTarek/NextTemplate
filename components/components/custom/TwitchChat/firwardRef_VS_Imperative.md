### 1. Fix for `Tabs` Export Error

#### Cause of the Error
In `app/page.tsx` (line 16), the `Tabs` component was being imported via named import:
```tsx
import { Tabs } from '@/components/custom/Taps'
```
However, inside [Taps.tsx](file:///d:/Node.js/NextJSTempelate/tempelate/components/custom/Taps.tsx), the component was declared locally as `const Tabs = ...` without any `export` statement.

#### Resolution
Updated [Taps.tsx](file:///d:/Node.js/NextJSTempelate/tempelate/components/custom/Taps.tsx) to export `Tabs` both as a named export and default export, as well as exporting its type interfaces:

```tsx
export interface Tab {
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: Tab[];
}

export const Tabs = ({ tabs }: TabsProps) => {
  // ...
};

export default Tabs;
```

---

### 2. Difference Between `React.forwardRef` and `useImperativeHandle`

In React, both are used when a parent component needs access to something inside a child component, but they serve two distinct purposes:

| Feature | `React.forwardRef` | `useImperativeHandle` |
| :--- | :--- | :--- |
| **Primary Role** | Passes a `ref` through a component to a child DOM element. | Customizes and limits what is exposed via the `ref` to the parent. |
| **What Parent Gets** | Direct access to the raw DOM node (e.g., `HTMLDivElement`). | A custom object with explicit methods/properties defined by the child. |
| **Encapsulation** | **Low**: Exposes the entire DOM node (`scrollTop`, `style`, `focus()`, etc.). | **High**: Only exposes the specific functions/data you choose. |
| **Prerequisites** | Standalone Higher-Order Component (HOC wrapper). | Must be used **inside** a component wrapped with `forwardRef`. |

---

#### Detailed Breakdown & Examples

#### 1. `React.forwardRef` (Raw DOM Forwarding)
Used in [Chat.tsx](file:///d:/Node.js/NextJSTempelate/tempelate/components/custom/TwitchChat/twitch-chat-clone/components/Chat.tsx#L28-L30) to pass the raw `<div>` element ref directly to the parent:

```tsx
// Child
const ChatMessagesBox = React.forwardRef<HTMLDivElement, { messages: MessageModel[] }>(
  ({ messages }, ref) => {
    return <div ref={ref} className="overflow-y-auto">...</div>;
  }
);

// Parent
const parentRef = useRef<HTMLDivElement>(null);
// parentRef.current is the actual HTMLDivElement instance
```

#### 2. `useImperativeHandle` (Custom API / Abstraction)
If you do not want the parent to manipulate the `<div>` directly, but instead want to expose a clean imperative API (like `scrollToBottom()`):

```tsx
export interface ChatMessagesBoxHandle {
  scrollToBottom: () => void;
}

const ChatMessagesBox = React.forwardRef<ChatMessagesBoxHandle, { messages: MessageModel[] }>(
  ({ messages }, ref) => {
    const internalDivRef = React.useRef<HTMLDivElement>(null);

    // Customize the ref instance exposed to parent
    React.useImperativeHandle(ref, () => ({
      scrollToBottom() {
        if (internalDivRef.current) {
          internalDivRef.current.scrollTop = internalDivRef.current.scrollHeight;
        }
      }
    }));

    return <div ref={internalDivRef}>...</div>;
  }
);

// Parent
const parentRef = useRef<ChatMessagesBoxHandle>(null);
// parentRef.current.scrollToBottom(); // Clean API, raw div is hidden
```

### Summary Rule of Thumb
- Use **`forwardRef` alone** when the parent component simply needs raw access to a native DOM element (e.g., for auto-focusing, measuring dimensions, or raw scroll listener bindings).
- Use **`forwardRef` + `useImperativeHandle`** when you want to encapsulate component logic and only expose specific control methods (e.g., `play()`, `pause()`, `scrollToBottom()`, `resetForm()`) to the parent.