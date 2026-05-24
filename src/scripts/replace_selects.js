const fs = require('fs');

const file = 'd:/asp/fronend_inventory_22022026/src/views/inventory/setup/ItemCreate.vue';
let content = fs.readFileSync(file, 'utf-8');

const replacements = [
  {
    regex: /<el-select\s+v-model="form\.category_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="categorySelectRef" v-model="form.category_id" endpoint="item-categories" placeholder="Select category" />`
  },
  {
    regex: /<el-select\s+v-model="form\.group_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="groupSelectRef" v-model="form.group_id" endpoint="inv-item-groups" placeholder="Select group" />`
  },
  {
    regex: /<el-select\s+v-model="form\.unit_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="unitSelectRef" v-model="form.unit_id" endpoint="inv-units" placeholder="Select unit" />`
  },
  {
    regex: /<el-select\s+v-model="form\.color_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="colorSelectRef" v-model="form.color_id" endpoint="inv-item-colors" placeholder="Select color" />`
  },
  {
    regex: /<el-select\s+v-model="form\.style_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="styleSelectRef" v-model="form.style_id" endpoint="inv-item-styles" placeholder="Select type/style" />`
  },
  {
    regex: /<el-select\s+v-model="form\.brand_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="brandSelectRef" v-model="form.brand_id" endpoint="inv-item-brands" placeholder="Select brand" />`
  },
  {
    regex: /<el-select\s+v-model="form\.model_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="modelSelectRef" v-model="form.model_id" endpoint="inv-item-models" placeholder="Select model" />`
  },
  {
    regex: /<el-select\s+v-model="form\.size_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="sizeSelectRef" v-model="form.size_id" endpoint="inv-item-sizes" placeholder="Select size" />`
  },
  {
    regex: /<el-select\s+v-model="form\.grade_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="gradeSelectRef" v-model="form.grade_id" endpoint="inv-item-grades" placeholder="Select grade" />`
  },
  {
    regex: /<el-select\s+v-model="form\.origin_id"[\s\S]*?<\/el-select>/,
    replace: `<PaginatedSelect ref="originSelectRef" v-model="form.origin_id" endpoint="invitemorigins" placeholder="Select origin" />`
  }
];

replacements.forEach(r => {
  content = content.replace(r.regex, r.replace);
});

// Update script imports and refs
if (!content.includes('import PaginatedSelect')) {
  content = content.replace(/<script setup>\s*import { ref, reactive/g, 
`<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import PaginatedSelect from '@/components/PaginatedSelect.vue'

const categorySelectRef = ref(null)
const groupSelectRef = ref(null)
const unitSelectRef = ref(null)
const colorSelectRef = ref(null)
const styleSelectRef = ref(null)
const brandSelectRef = ref(null)
const modelSelectRef = ref(null)
const sizeSelectRef = ref(null)
const gradeSelectRef = ref(null)
const originSelectRef = ref(null)

// Rest of imports
// Remove the original vue import to prevent duplicate
// WAIT, replacing exactly the line is safer:`);

  // Proper import replacement
  content = content.replace(/import \{ ref, reactive, computed, onMounted, watch \} from 'vue'/, 
`import { ref, reactive, computed, onMounted, watch } from 'vue'
import PaginatedSelect from '@/components/PaginatedSelect.vue'

const categorySelectRef = ref(null)
const groupSelectRef = ref(null)
const unitSelectRef = ref(null)
const colorSelectRef = ref(null)
const styleSelectRef = ref(null)
const brandSelectRef = ref(null)
const modelSelectRef = ref(null)
const sizeSelectRef = ref(null)
const gradeSelectRef = ref(null)
const originSelectRef = ref(null)`);
}

// Update saveSubEntity logic to use refs instead of full store fetch
const saveSubEntityRegex = /async function saveSubEntity\(\) \{[\s\S]*?showApiError\(e, 'Failed to save sub-entity'\)\s*\}\s*finally \s*\{\s*subModal\.saving = false\s*\}\s*\}/;

const newSaveSubEntity = `async function saveSubEntity() {
  if (!subFormRef.value) return
  const valid = await subFormRef.value.validate().catch(() => false)
  if (!valid) return

  subModal.saving = true
  try {
    const payload = getSubEntityPayload()

    let res
    if (subModal.type === 'category') {
      res = await categoryStore.addCategory(payload)
      categorySelectRef.value?.addOption(res)
      form.category_id = res.id ?? res.Id
    } else if (subModal.type === 'group') {
      res = await groupStore.addItemGroup(payload)
      groupSelectRef.value?.addOption(res)
      form.group_id = res.id ?? res.Id
    } else if (subModal.type === 'unit') {
      res = await unitStore.addItemUom(payload)
      unitSelectRef.value?.addOption(res)
      form.unit_id = res.id ?? res.Id
    } else if (subModal.type === 'colorToolStripMenuItem') {
      res = await colorStore.addColor(payload)
      colorSelectRef.value?.addOption(res)
      form.color_id = res.id ?? res.Id
    } else if (subModal.type === 'styleDetailToolStripMenuItem') {
      res = await styleStore.addStyle(payload)
      styleSelectRef.value?.addOption(res)
      form.style_id = res.id ?? res.Id
    } else if (subModal.type === 'brandToolStripMenuItem') {
      res = await brandStore.addBrand(payload)
      brandSelectRef.value?.addOption(res)
      form.brand_id = res.id ?? res.Id
    } else if (subModal.type === 'modelToolStripMenuItem') {
      res = await modelStore.addModel(payload)
      modelSelectRef.value?.addOption(res)
      form.model_id = res.id ?? res.Id
    } else if (subModal.type === 'sizeToolStripMenuItem') {
      res = await sizeStore.addSize(payload)
      sizeSelectRef.value?.addOption(res)
      form.size_id = res.id ?? res.Id
    } else if (subModal.type === 'gradeToolStripMenuItem') {
      res = await gradeStore.addGrade(payload)
      gradeSelectRef.value?.addOption(res)
      form.grade_id = res.id ?? res.Id
    } else if (subModal.type === 'originToolStripMenuItem') {
      res = await originStore.addOrigin(payload)
      originSelectRef.value?.addOption(res)
      form.origin_id = res.id ?? res.Id
    }

    ElMessage.success(\`\${subModal.title} added successfully!\`)
    closeSubModal()
  } catch (e) {
    showApiError(e, 'Failed to save sub-entity')
  } finally {
    subModal.saving = false
  }
}`;

content = content.replace(saveSubEntityRegex, newSaveSubEntity);

// Finally remove the heavy Promise.all from onMounted
const onMountedRegex = /await Promise\.all\(\[\s*categoryStore\.fetchCategories\(\)[\s\S]*?gradeStore\.fetchGrades\(\),\s*\]\)/;
content = content.replace(onMountedRegex, `// PaginatedSelect handles fetching lazily!`);

fs.writeFileSync(file, content, 'utf-8');
console.log('Replacements completed.');
