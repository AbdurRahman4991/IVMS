<!-- src/components/ActionButtons.vue -->
<template>
  <div class="flex gap-2">
    <el-tooltip content="Show Details" placement="top" v-if="show">
      <el-button
        type="info"
        size="small"
        icon="View"
        plain
        @click="$emit('show')"
      >
        Show
      </el-button>
    </el-tooltip>

    <el-tooltip content="Edit Record" placement="top" v-if="edit">
      <el-button
        type="primary"
        size="small"
        icon="Edit"
        @click="$emit('edit')"
      >
        Edit
      </el-button>
    </el-tooltip>

    <el-tooltip content="Send/Upload" placement="top" v-if="send">
      <el-button
        type="warning"
        size="small"
        icon="Upload"
        @click="$emit('send')"
      >
        Send
      </el-button>
    </el-tooltip>

    <el-tooltip content="Delete Record" placement="top" v-if="remove">
      <el-button
        type="danger"
        size="small"
        icon="Delete"
        @click="$emit('delete')"
      >
        Delete
      </el-button>
    </el-tooltip>
  </div>
</template>

<script setup>
defineProps({
  show: Boolean,
  edit: Boolean,
  send: Boolean,
  remove: Boolean,
})
</script>
