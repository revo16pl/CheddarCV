import * as React from "react"
import { cn } from "../../lib/utils"

const TabsContext = React.createContext<{
    activeTab?: string;
    setActiveTab?: (v: string) => void;
} | null>(null);

const Tabs = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { value?: string, onValueChange?: (v: string) => void, defaultValue?: string }>(
    ({ className, value, onValueChange, defaultValue, children, ...props }, ref) => {
        const [activeTab, setActiveTab] = React.useState(defaultValue || value || "");

        React.useEffect(() => {
            if (value !== undefined) setActiveTab(value);
        }, [value]);

        const handleValueChange = (v: string) => {
            setActiveTab(v);
            onValueChange?.(v);
        };

        return (
            <TabsContext.Provider value={{ activeTab, setActiveTab: handleValueChange }}>
                <div
                    ref={ref}
                    className={cn("w-full", className)}
                    {...props}
                >
                    {children}
                </div>
            </TabsContext.Provider>
        )
    }
)
Tabs.displayName = "Tabs"

const TabsList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                "inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground",
                className
            )}
            {...props}
        />
    )
)
TabsList.displayName = "TabsList"

const TabsTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }>(
    ({ className, value, ...props }, ref) => {
        const context = React.useContext(TabsContext);
        const isActive = context?.activeTab === value;

        return (
            <button
                ref={ref}
                type="button"
                onClick={() => context?.setActiveTab?.(value)}
                className={cn(
                    "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                    isActive
                        ? "bg-background text-foreground shadow-sm"
                        : "hover:text-foreground",
                    className
                )}
                {...props}
            />
        )
    }
)
TabsTrigger.displayName = "TabsTrigger"

const TabsContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { value: string }>(
    ({ className, value, ...props }, ref) => {
        const context = React.useContext(TabsContext);
        const [shouldRender, setShouldRender] = React.useState(context?.activeTab === value);
        const [isAnimating, setIsAnimating] = React.useState(false);

        React.useEffect(() => {
            if (context?.activeTab === value) {
                setShouldRender(true);
                setIsAnimating(true);
            } else {
                setIsAnimating(false);
                const timer = setTimeout(() => setShouldRender(false), 300);
                return () => clearTimeout(timer);
            }
        }, [context?.activeTab, value]);

        if (!shouldRender) return null;

        return (
            <div
                ref={ref}
                className={cn(
                    "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    "transition-all duration-300",
                    isAnimating
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-2",
                    className
                )}
                {...props}
            />
        );
    }
)
TabsContent.displayName = "TabsContent"

export { Tabs, TabsList, TabsTrigger, TabsContent }
