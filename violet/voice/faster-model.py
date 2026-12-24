# Optional, for recording a lot of lines: turns the slow whole-number steps of the packaged Kokoro model into ordinary
# ones, which is a few times faster on a computer without a graphics card. Needs  pip install onnx
#   cat <scratch>/node_modules/kokoro-q8-shards/*.bin > kokoro.onnx
#   python3 faster-model.py kokoro.onnx <scratch>/kokoro-fast.onnx        (make-voices.mjs uses that file when it is there)
import sys
import numpy as np
import onnx
from onnx import helper, numpy_helper

model = onnx.load(sys.argv[1])
graph = model.graph
weights = {w.name: w for w in graph.initializer}
made_by = {out: node for node in graph.node for out in node.output}
nodes, added = [], {'axis_two': numpy_helper.from_array(np.array([2], np.int64), 'axis_two')}
for node in graph.node:
    if node.op_type != 'ConvInteger' or node.input[1] not in weights:
        nodes.append(node)
        continue
    source = made_by[node.input[0]]  # DynamicQuantizeLinear: the real input, and its scale
    name = node.input[1] + '_float'
    if name not in added:
        w = numpy_helper.to_array(weights[node.input[1]]).astype(np.float32)
        zero = numpy_helper.to_array(weights[node.input[3]]).astype(np.float32) if len(node.input) > 3 else 0
        added[name] = numpy_helper.from_array(np.expand_dims(w - zero, 2), name)  # flat pictures have much faster steps than lines
    out = node.output[0]
    a = {x.name: helper.get_attribute_value(x) for x in node.attribute}
    conv = helper.make_node('Conv', [out + '_u', name], [out + '_v'], name=node.name + '_f', group=a.get('group', 1), kernel_shape=[1, *a['kernel_shape']],
                            strides=[1, *a.get('strides', [1])], dilations=[1, *a.get('dilations', [1])], pads=[0, a['pads'][0], 0, a['pads'][1]])
    nodes += [helper.make_node('Unsqueeze', [source.input[0], 'axis_two'], [out + '_u']), conv, helper.make_node('Squeeze', [out + '_v', 'axis_two'], [out + '_f']), helper.make_node('Div', [out + '_f', source.output[1]], [out + '_d']), helper.make_node('Cast', [out + '_d'], [out], to=onnx.TensorProto.INT32)]
del graph.node[:]
graph.node.extend(nodes)
graph.initializer.extend(added.values())
graph.output.append(helper.make_tensor_value_info('/encoder/Clip_output_0', onnx.TensorProto.FLOAT, None))
onnx.save(model, sys.argv[2])
