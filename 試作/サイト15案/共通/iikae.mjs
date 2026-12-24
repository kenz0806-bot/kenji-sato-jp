// 見本の会社の断り書きは、「説明用」の言い方でそろえる。正本（naiyou）は変えず、書き出すときに替える
export const iikae = s => String(s).replaceAll('架空の会社の資料です', '説明用につくった資料です').replaceAll('説明のための架空のもの', '説明のためにつくったもの').replaceAll('架空', '説明用');
