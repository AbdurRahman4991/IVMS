<template>
  <el-select
    v-model="internalValue"
    :placeholder="placeholder"
    filterable
    remote
    :remote-method="remoteMethod"
    :loading="loading"
    class="w-full flex-1"
    clearable
    @clear="handleClear"
    @visible-change="handleVisibleChange"
    popper-class="paginated-select-popper"
  >
    <el-option
      v-for="item in options"
      :key="item.id"
      :label="item.name"
      :value="item.id"
    >
      <div class="flex justify-between items-center">
        <span>{{ item.name }}</span>
        <span class="text-gray-400 text-xs ml-2" v-if="item.code">#{{ item.code }}</span>
      </div>
    </el-option>
    <div v-if="loading && options.length > 0" class="text-center py-2 text-gray-400 text-sm">
      Loading more...
    </div>
  </el-select>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import api from '@/plugins/axios'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: null
  },
  endpoint: {
    type: String,
    required: true
  },
  placeholder: {
    type: String,
    default: 'Select'
  },
  sortColumn: {
    type: String,
    default: ''
  },
  sortDirection: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const internalValue = ref(props.modelValue)
const options = ref([])
const loading = ref(false)
const pageNumber = ref(1)
const pageSize = 20
const hasMore = ref(true)
const searchTerm = ref('')
let scrollEl = null

watch(() => props.modelValue, (newVal) => {
  internalValue.value = newVal
})

watch(internalValue, (newVal) => {
  emit('update:modelValue', newVal)
})

function debounce(func, wait) {
  let timeout;
  return function(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

const fetchData = async (reset = false) => {
  if (reset) {
    pageNumber.value = 1
    options.value = []
    hasMore.value = true
  }
  
  if (!hasMore.value) return

  loading.value = true
  try {
    const params = {
      PageNumber: pageNumber.value,
      PageSize: pageSize
    }

    if (props.sortColumn) {
      params.SortColumn = props.sortColumn
    }

    if (props.sortDirection) {
      params.SortDirection = String(props.sortDirection).toLowerCase()
    }
    
    if (searchTerm.value) {
      params.SearchTerm = searchTerm.value
    }
    
    const res = await api.get(props.endpoint, { params })
    
    const root = res?.data || {}
    const data = root?.data || root?.Data || {}
    let items = []
    if (Array.isArray(data?.items)) items = data.items
    else if (Array.isArray(data?.Items)) items = data.Items
    else if (Array.isArray(root?.items)) items = root.items
    else if (Array.isArray(root?.Items)) items = root.Items
    else if (Array.isArray(data)) items = data
    else if (Array.isArray(root)) items = root

    const normalizedItems = items.map(item => {
      // Extensive fallback for various backend property names
      const name = item.name ?? item.Name 
        ?? item.categoryName ?? item.CategoryName
        ?? item.groupName ?? item.GroupName
        ?? item.unitName ?? item.UnitName ?? item.uom ?? item.Uom
        ?? item.colorName ?? item.ColorName ?? item.color ?? item.Color
        ?? item.styleName ?? item.StyleName ?? item.style ?? item.Style
        ?? item.brandName ?? item.BrandName ?? item.brand ?? item.Brand
        ?? item.modelName ?? item.ModelName ?? item.model ?? item.Model
        ?? item.sizeName ?? item.SizeName ?? item.size ?? item.Size
        ?? item.gradeName ?? item.GradeName ?? item.grade ?? item.Grade
        ?? item.originName ?? item.OriginName ?? item.origin ?? item.Origin
        ?? item.shortName ?? item.ShortName ?? item.short_name
        ?? item.item_name ?? item.itemName 
        ?? `Item #${item.id ?? item.Id}`
        
      return {
        id: item.id ?? item.Id,
        name: name,
        code: item.code ?? item.Code ?? item.custom_code ?? item.customCode
      }
    })

    const newOptions = [...options.value, ...normalizedItems]
    
    const uniqueOptions = []
    const map = new Map()
    for (const item of newOptions) {
      if (!map.has(item.id)) {
        map.set(item.id, true)
        uniqueOptions.push(item)
      }
    }
    
    options.value = uniqueOptions

    const totalCount = data.totalCount || data.TotalCount || root.totalCount || root.TotalCount || 0
    if (options.value.length >= totalCount || items.length < pageSize) {
      hasMore.value = false
    } else {
      pageNumber.value++
    }
  } catch (error) {
    console.error('Failed to fetch paginated data:', error)
  } finally {
    loading.value = false
  }
}

const remoteMethod = debounce((query) => {
  searchTerm.value = query
  fetchData(true)
}, 300)

const handleScroll = (e) => {
  const { scrollTop, scrollHeight, clientHeight } = e.target;
  if (scrollTop + clientHeight >= scrollHeight - 10) {
    if (!loading.value && hasMore.value) {
      fetchData();
    }
  }
}

const handleVisibleChange = (visible) => {
  if (visible) {
    setTimeout(() => {
      // Find the scroll wrapper for THIS select using the popper class
      const popper = document.querySelector('.paginated-select-popper')
      if (popper) {
        const wrap = popper.querySelector('.el-scrollbar__wrap')
        if (wrap) {
          scrollEl = wrap
          wrap.addEventListener('scroll', handleScroll)
        }
      }
    }, 100)
  } else {
    if (scrollEl) {
      scrollEl.removeEventListener('scroll', handleScroll)
      scrollEl = null
    }
  }
}

const handleClear = () => {
  searchTerm.value = ''
  fetchData(true)
}

const addOption = (item) => {
  if (!item) return
  
  const name = item.name ?? item.Name 
    ?? item.categoryName ?? item.CategoryName
    ?? item.groupName ?? item.GroupName
    ?? item.unitName ?? item.UnitName ?? item.uom ?? item.Uom
    ?? item.colorName ?? item.ColorName ?? item.color ?? item.Color
    ?? item.styleName ?? item.StyleName ?? item.style ?? item.Style
    ?? item.brandName ?? item.BrandName ?? item.brand ?? item.Brand
    ?? item.modelName ?? item.ModelName ?? item.model ?? item.Model
    ?? item.sizeName ?? item.SizeName ?? item.size ?? item.Size
    ?? item.gradeName ?? item.GradeName ?? item.grade ?? item.Grade
    ?? item.originName ?? item.OriginName ?? item.origin ?? item.Origin
    ?? item.shortName ?? item.ShortName ?? item.short_name
    ?? item.item_name ?? item.itemName 
    ?? `Item #${item.id ?? item.Id}`

  const normalized = {
    id: item.id ?? item.Id,
    name: name,
    code: item.code ?? item.Code ?? item.custom_code ?? item.customCode
  }
  if (!options.value.find(o => o.id === normalized.id)) {
    options.value.unshift(normalized)
  }
}

defineExpose({
  refresh: () => fetchData(true),
  addOption
})

onMounted(() => {
  fetchData(true)
})

onBeforeUnmount(() => {
  if (scrollEl) {
    scrollEl.removeEventListener('scroll', handleScroll)
  }
})
</script>
