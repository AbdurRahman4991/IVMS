const fs = require('fs');
const path = require('path');

const files = [
    'src/views/inventory/setup/ColorList.vue',
    'src/views/inventory/setup/CurrencyList.vue',
    'src/views/inventory/setup/FinancialYearList.vue',
    'src/views/inventory/setup/GradeList.vue',
    'src/views/inventory/setup/ModelList.vue',
    'src/views/inventory/setup/SizeList.vue',
    'src/views/inventory/setup/StyleList.vue',
    'src/views/inventory/setup/VehicalList.vue'
];

const companyFilterHtml = `          <el-form-item label="Company" class="!mb-0">
            <el-select v-model="store.filters.CompanyId" placeholder="All" clearable class="!w-44">
              <el-option v-for="company in companyStore.companies" :key="company.id" :label="company.name" :value="company.id" />
            </el-select>
          </el-form-item>
`;

for (const relPath of files) {
    const fullPath = path.join(__dirname, relPath);
    if (!fs.existsSync(fullPath)) {
        console.error("Missing file:", fullPath);
        continue;
    }
    
    let content = fs.readFileSync(fullPath, 'utf8');

    // 1. Add Company Filter before Sort By
    if (!content.includes('label="Company"')) {
        content = content.replace(/<el-form-item label="Sort By"/, companyFilterHtml + '\n          <el-form-item label="Sort By"');
    }

    // 2. Add import for companyStore
    if (!content.includes('useCompanyStore')) {
        content = content.replace(/(import { use[a-zA-Z]+Store } from '@\/stores\/.*?')/, "$1\nimport { useCompanyStore } from '@/stores/user/setup/companyStore'");
    }

    // 3. Add const companyStore
    if (!content.includes('const companyStore = useCompanyStore()')) {
        content = content.replace(/(const store = use[a-zA-Z]+Store\(\))/, "$1\nconst companyStore = useCompanyStore()");
    }

    // 4. Add fetchCompanies to onMounted
    if (!content.includes('fetchCompanies(1)')) {
        content = content.replace(/onMounted\(async \(\) => {/, "onMounted(async () => {\n  companyStore.pagination.per_page = 1000\n  await companyStore.fetchCompanies(1)");
    }

    fs.writeFileSync(fullPath, content, 'utf8');
    console.log("Updated", relPath);
}
