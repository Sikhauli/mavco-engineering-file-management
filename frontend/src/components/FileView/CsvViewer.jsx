import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';

const CsvViewer = ({ csvUrl }) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchCsv = async () => {
      const response = await fetch(csvUrl);
      const text = await response.text();
      const parsedData = Papa.parse(text, { header: true }).data;
      setData(parsedData);
    };

    fetchCsv();
  }, [csvUrl]);

  return (
    <table>
      <thead>
        <tr>
          {data[0] && Object.keys(data[0]).map((key) => <th key={key}>{key}</th>)}
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => (
          <tr key={index}>
            {Object.values(row).map((value, i) => <td key={i}>{value}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default CsvViewer;
