import Slider from '@mui/material/Slider';

import { getUniqueValues } from './IForesterMap';

type FilterSlider = {
  name: string;
  label: string;
  minThumb: number;
  maxThumb: number;
  unit: string;
  step: number;
  formatValue?: (value: number) => string;
  updateMinThumb: (value: number) => void;
  updateMaxThumb: (value: number) => void;
  values: number[];
};

function getDecimalPlaces(step: number): number {
  const [, decimals = ''] = step.toString().split('.');
  return decimals.length;
}

export default function FilterSlider({
  name,
  label,
  minThumb,
  maxThumb,
  unit,
  step,
  formatValue = String,
  updateMinThumb,
  updateMaxThumb,
  values,
}: FilterSlider) {
  function valuetext(value: number) {
    return `${formatValue(value)} ${unit}`;
  }

  const marks = (() => {
    const uniqueValues = getUniqueValues(values) as number[];

    if (uniqueValues.length <= 10) {
      return uniqueValues.map((v) => ({
        label: `${formatValue(v)} ${unit}`,
        value: v as number,
      }));
    }

    // Sort the values
    const sortedValues = uniqueValues.sort((a, b) => a - b);

    // Select 10 evenly distributed values
    const step = Math.floor(sortedValues.length / 9); // 9 intervals = 10 values
    const selectedValues = sortedValues.filter(
      (_, index) => index % step === 0
    );

    // Ensure the last value is included (in case of rounding issues)
    if (
      selectedValues[selectedValues.length - 1] !==
      sortedValues[sortedValues.length - 1]
    ) {
      selectedValues.push(sortedValues[sortedValues.length - 1]);
    }

    return selectedValues.map((v) => ({
      label: `${formatValue(v)} ${unit}`,
      value: v,
    }));
  })();

  // Snap bounds outward to the step so the end values stay selectable
  const decimalPlaces = getDecimalPlaces(step);
  const factor = 10 ** decimalPlaces;
  const toSteps = (value: number) => Number((value * factor).toFixed(6));
  const min = Math.floor(toSteps(Math.min(...values))) / factor;
  const max = Math.ceil(toSteps(Math.max(...values))) / factor;

  return (
    <div className="flex justify-center h-52 p-2.5">
      <Slider
        id={name}
        getAriaLabel={() => label}
        orientation="vertical"
        getAriaValueText={valuetext}
        defaultValue={[
          parseFloat(minThumb.toFixed(decimalPlaces)),
          parseFloat(maxThumb.toFixed(decimalPlaces)),
        ]}
        marks={marks}
        min={min}
        max={max}
        step={step}
        valueLabelDisplay="on"
        valueLabelFormat={formatValue}
        value={[
          parseFloat(minThumb.toFixed(decimalPlaces)),
          parseFloat(maxThumb.toFixed(decimalPlaces)),
        ]}
        onChange={(_, newValues) => {
          updateMinThumb(newValues[0]);
          updateMaxThumb(newValues[1]);
        }}
        sx={{
          '& .MuiSlider-thumb': {
            width: '14px',
            height: '4px',
            backgroundColor: 'white',
            border: '1px solid #ABABAB',
            borderRadius: '6px',
          },
          '& .MuiSlider-markLabel': {
            fontSize: '10px',
            color: '#ABABAB',
            left: '30px',
          },
          '& .MuiSlider-valueLabel': {
            backgroundColor: 'rgba(0,0,0,0)',
            color: 'black',
            fontSize: '12px',
            right: '10px',
          },
          '& .MuiSlider-track': {
            width: '6px',
            color: '#3471FF',
          },
          '& .MuiSlider-rail': {
            width: '4px',
            color: '#CECECE',
          },
        }}
      />
    </div>
  );
}
