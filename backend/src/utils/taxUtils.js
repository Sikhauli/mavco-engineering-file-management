<<<<<<< HEAD
// utils/taxUtils.js
=======
>>>>>>> main
const cheerio = require('cheerio');
const axios = require('axios');
const NodeCache = require('node-cache');

<<<<<<< HEAD
const cache = new NodeCache({ stdTTL: 86400 }); // Cache for 24 hours
=======
const cache = new NodeCache({ stdTTL: 86400 });
>>>>>>> main
const SARS_URL = 'https://www.sars.gov.za/tax-rates/';

// Enhanced fallback data
const FALLBACK_TAX_TABLES = {
  2023: {
    individuals: [
      { income: '1 – 237 100', taxRate: '18% of taxable income' },
      { income: '237 101 – 370 500', taxRate: '42 678 + 26% of taxable income above 237 100' },
      { income: '370 501 – 512 800', taxRate: '77 362 + 31% of taxable income above 370 500' },
      { income: '512 801 – 673 000', taxRate: '121 475 + 36% of taxable income above 512 800' },
      { income: '673 001 – 857 900', taxRate: '179 147 + 39% of taxable income above 673 000' },
      { income: '857 901 – 1 817 000', taxRate: '251 258 + 41% of taxable income above 857 900' },
      { income: '1 817 001 and above', taxRate: '644 489 + 45% of taxable income above 1 817 000' }
    ],
    companies: [
      { income: 'All taxable income', taxRate: '27%' }
    ],
    source: 'fallback',
    lastUpdated: '2023-03-01'
  }
};

// Tax calculation utility
const taxUtils = {
  taxData: null,
  
  async fetchTaxTables() {
    try {
      const cacheKey = `tax-tables-${new Date().getFullYear()}`;
      const cachedData = cache.get(cacheKey);
      
      if (cachedData) {
        this.taxData = cachedData;
        return cachedData;
      }

      const currentYear = new Date().getFullYear();
      let response;

      try {
        response = await axios.get(SARS_URL, {
          timeout: 5000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });
      } catch (err) {
        console.warn(`Failed to fetch from SARS: ${err.message}`);
        return this.serveFallbackData(currentYear, cacheKey);
      }

      const $ = cheerio.load(response.data);
      const taxData = {
        individuals: [],
        companies: [],
        trusts: [],
        source: 'sars',
        year: currentYear,
        lastUpdated: this.extractLastUpdated($)
      };

      const individualTables = $('h2, h3').filter((i, el) => 
        $(el).text().toLowerCase().includes('individual')
      ).next('table');

      if (individualTables.length > 0) {
        taxData.individuals = this.parseTaxTable($, individualTables.first());
      } else {
        console.warn("⚠️ Could not find individual tax tables in HTML. Falling back.");
        return this.serveFallbackData(currentYear, cacheKey);
      }

      cache.set(cacheKey, taxData);
      this.taxData = taxData;
      return taxData;

    } catch (err) {
      console.error('Tax table processing error:', err);
      const currentYear = new Date().getFullYear();
      return this.serveFallbackData(currentYear);
    }
  },

  parseTaxTable($, table) {
    const brackets = [];
    const rows = $(table).find('tr');

    rows.each((index, row) => {
      const cols = $(row).find('td');
      if (cols.length >= 2) {
        brackets.push({
          income: $(cols[0]).text().trim(),
          taxRate: $(cols[1]).text().trim(),
          ...(cols.length > 2 ? { rebates: $(cols[2]).text().trim() } : {})
        });
      }
    });

    return brackets;
  },

  extractLastUpdated($) {
    const dateText = $('p, div').filter((i, el) => 
      $(el).text().toLowerCase().includes('last updated')
    ).first().text();

    const dateMatch = dateText.match(/\d{4}-\d{2}-\d{2}/);
    return dateMatch ? dateMatch[0] : new Date().toISOString().split('T')[0];
  },

  serveFallbackData(year, cacheKey = null) {
    const fallbackData = FALLBACK_TAX_TABLES[2023];
    
    if (cacheKey) {
      cache.set(cacheKey, fallbackData);
    }

    this.taxData = fallbackData;
    return fallbackData;
  },

  parseTaxRate(rateString) {
    const match = rateString.match(/(\d+)%/);
    return match ? parseInt(match[1]) : 0;
  },

  parseIncomeRange(incomeRange) {
    // Normalize string
    incomeRange = incomeRange.replace(/\s+/g, '');
    
    if (incomeRange.includes('andabove')) {
      const min = parseInt(incomeRange.match(/(\d+)/)[0]);
      return { min, max: Infinity };
    }
  
    const parts = incomeRange.split(/–|-/);
    return {
      min: parseInt(parts[0].replace(/\D+/g, '')),
      max: parseInt(parts[1].replace(/\D+/g, ''))
    };
  },

  parseFixedAmount(rateString) {
    // Extract fixed amount from strings like "42 678 + 26%"
    const match = rateString.match(/^([\d\s,]+)\s*\+/);
    return match ? parseInt(match[1].replace(/\D+/g, '')) : 0;
  },

  async calculateTax(income, type = 'individuals') {
    if (!this.taxData) {
      this.taxData = this.serveFallbackData(2023);
    }
  
    const brackets = this.taxData[type];
    let tax = 0;
    let previousBracketMax = 0;
  
    for (const bracket of brackets) {
      const { min, max } = this.parseIncomeRange(bracket.income);
      const rate = this.parseTaxRate(bracket.taxRate);
      const fixedAmount = this.parseFixedAmount(bracket.taxRate);
  
      if (income <= min) continue;
  
      const taxableAmount = Math.min(income, max) - min;
      
      // For the first bracket with a fixed amount, add it once
      if (fixedAmount > 0 && previousBracketMax === 0) {
        tax += fixedAmount;
      }
      
      tax += taxableAmount * (rate / 100);
      previousBracketMax = max;
  
      if (income <= max) break;
    }
  
    return {
      taxAmount: Math.round(tax),
      effectiveRate: parseFloat(((tax / income) * 100).toFixed(2)),
      monthlyTax: Math.round(tax / 12),
      annualIncome: income,
      taxBrackets: brackets
    };
  }
};

module.exports = taxUtils;