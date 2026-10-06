"use client"

import * as React from "react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Field, FieldLabel } from "@/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, CircleAlert } from "lucide-react"

export function DateRange({ label, id, value, onChange, error, required = false, disabled = false }) {
  
    const [date, setDate] = React.useState({from: '', to: ''})

    const handleDateChange = (value) => {
        setDate(value);
        if(value?.from && value?.to){
            const formattedValue = {
                from: format(value.from, "yyyy-MM-dd"),
                to: format(value.to, "yyyy-MM-dd"),
            };
            onChange(formattedValue);
        }
    }

    React.useEffect(() => {
        if(value){
            setDate({from: new Date(value.from), to: new Date(value.to)});
        }
    }, [value]);

    return (
        <Field className="mx-auto w-60">
            {label && 
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
            }
            <Popover>
                <PopoverTrigger asChild>
                <Button variant="outline" id={id} className="justify-start px-2.5 font-normal">
                    <CalendarIcon />
                    {date?.from ? (
                    date.to ? (
                        <>
                        {format(date.from, "LLL dd, y")} -{" "}
                        {format(date.to, "LLL dd, y")}
                        </>
                    ) : (
                        format(date.from, "LLL dd, y")
                    )
                    ) : (
                    <span>Pick a date</span>
                    )}
                </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={(value) => {handleDateChange(value)}}
                    numberOfMonths={2}
                />
                </PopoverContent>
            </Popover>
            {
                error &&
                <p className="text-red-500 text-xs flex items-center gap-1 mt-1">
                    <CircleAlert className="w-3 h-3 text-red-500" />
                    {error}
                </p>
            }
        </Field>
    )
}