import { useState, useEffect } from "react";
import Select from "@/components/vui/Select";
import { states, districts } from "@/store/states";

export default function StateAndDistrict({
    onStateChange,
    onDistrictChange,
    stateValue = "",
    districtValue = "",
    labelState = "",
    labelDistrict = "",
    stateError = "",
    districtError = "",
    readonly = { state: false, district: false },
}) {
    const [districtsList, setDistrictsList] = useState([]);
    const [selectedState, setSelectedState] = useState("");
    const [selectedDistrict, setSelectedDistrict] = useState("");

    useEffect(() => {
        if (stateValue) {
            const tempDistricts = districts[stateValue] || [];
            setDistrictsList(tempDistricts);

            const defaultDistrict = districtValue
                ? districtValue
                : tempDistricts.length > 0
                  ? tempDistricts[0]
                  : "";

            setSelectedDistrict(defaultDistrict);
        } else {
            setDistrictsList([]);
            setSelectedDistrict("");
        }

        setSelectedState(stateValue || "");
    }, [stateValue, districtValue]);

    const handleStateChange = (newValue) => {
        if (!newValue) {
            setSelectedState("");
            setSelectedDistrict("");
            setDistrictsList([]);

            onStateChange?.({
                state: "",
                district: "",
            });

            return;
        }

        const stateDistricts = districts[newValue] || [];
        const firstDistrict = stateDistricts.length > 0 ? stateDistricts[0] : "";

        setSelectedState(newValue);
        setDistrictsList(stateDistricts);
        setSelectedDistrict(firstDistrict);

        onStateChange?.({
            state: newValue,
            district: firstDistrict,
        });
    };

    const handleDistrictChange = (newValue) => {
        if (!newValue) {
            setSelectedDistrict("");

            onDistrictChange?.({
                state: selectedState,
                district: "",
            });

            return;
        }

        setSelectedDistrict(newValue);

        onDistrictChange?.({
            state: selectedState,
            district: newValue,
        });
    };

    return (
        <>
            <Select
                id="state"
                label={labelState}
                required={Boolean(labelState)}
                placeholder="Select State"
                value={selectedState}
                disabled={readonly.state}
                options={{ data: states }}
                onChange={(e) => handleStateChange(e.target.value)}
                error={stateError}
            />

            <Select
                id="district"
                label={labelDistrict}
                required={Boolean(labelDistrict)}
                placeholder="Select District"
                value={selectedDistrict}
                disabled={readonly.district}
                options={{ data: districtsList }}
                onChange={(e) => handleDistrictChange(e.target.value)}
                error={districtError}
            />
        </>
    );
}
